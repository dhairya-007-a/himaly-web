// Cloudflare D1 (SQLite). The Worker hands its D1 binding over with bindDb()
// at the start of every request (worker/index.js); every query here is a
// prepared statement with bound parameters, never string-built SQL.
let d1 = null;
export function bindDb(binding) {
  d1 = binding || null;
}
function db() {
  if (!d1) throw new Error("D1 binding DB is not configured");
  return d1;
}

// Limits checked in the database before every insert (one round trip):
//  - same visitor (hashed IP): at most RATE_LIMIT.max leads per RATE_LIMIT.minutes
//  - same phone + form already sent in the last DUP_MINUTES: treated as a
//    double-submit, answered "ok" without a second row
//  - whole site: more than FLOOD.max leads in FLOOD.minutes means a spam wave
//    (a real busy day is a few dozen); new leads get 503 and the visitor's form
//    falls back to WhatsApp, so the database is protected and nobody is stuck.
export const RATE_LIMIT = { max: 5, minutes: 10 };
export const DUP_MINUTES = 10;
export const FLOOD = { max: 300, minutes: 5 };

// created_at is stored as ISO-8601 UTC text ("2026-12-03T08:45:00.000Z"),
// which sorts and compares correctly as a string.
const since = (minutes) => new Date(Date.now() - minutes * 60_000).toISOString();

export async function guardCounts(ipHash, phone, kind) {
  const row = await db()
    .prepare(
      `SELECT
         COALESCE(SUM(CASE WHEN ip_hash = ?1 AND created_at > ?4 THEN 1 ELSE 0 END), 0) AS ip,
         COALESCE(SUM(CASE WHEN phone = ?2 AND kind = ?3 AND created_at > ?5 THEN 1 ELSE 0 END), 0) AS dup,
         COALESCE(SUM(CASE WHEN created_at > ?6 THEN 1 ELSE 0 END), 0) AS recent
       FROM leads
       WHERE created_at > ?7`
    )
    .bind(
      ipHash, phone, kind,
      since(RATE_LIMIT.minutes), since(DUP_MINUTES), since(FLOOD.minutes),
      since(Math.max(RATE_LIMIT.minutes, DUP_MINUTES, FLOOD.minutes))
    )
    .first();
  return row;
}

export async function insertLead(l) {
  return db()
    .prepare(
      `INSERT INTO leads (created_at, kind, role, name, phone, email, business, city, product, message, page, ip_hash, user_agent, status)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14)
       RETURNING id, created_at`
    )
    .bind(
      new Date().toISOString(), l.kind, l.role, l.name, l.phone, l.email, l.business, l.city, l.product,
      l.message, l.page, l.ip_hash, l.user_agent, l.status || "new"
    )
    .first();
}

const LEAD_COLS = "id, created_at, kind, role, name, phone, email, business, city, product, message, page, status";

export async function listLeads(status, limit) {
  const q = status
    ? db().prepare(`SELECT ${LEAD_COLS} FROM leads WHERE status = ?1 ORDER BY created_at DESC LIMIT ?2`).bind(status, limit)
    : db().prepare(`SELECT ${LEAD_COLS} FROM leads ORDER BY created_at DESC LIMIT ?1`).bind(limit);
  return (await q.all()).results;
}

export async function countByStatus() {
  return (await db().prepare("SELECT status, count(*) AS n FROM leads GROUP BY status").all()).results;
}

export async function setStatus(id, status) {
  return db().prepare("UPDATE leads SET status = ?1 WHERE id = ?2 RETURNING id, status").bind(status, id).first();
}

export async function ping() {
  await db().prepare("SELECT 1").first();
}
