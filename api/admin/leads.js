// /api/admin/leads: list, export and update leads. Bearer ADMIN_TOKEN required.
//   GET  ?status=new&limit=200&format=csv
//   PATCH { id, status }
import { listLeads, countByStatus, setStatus } from "../_lib/db.js";
import { json, readJson, checkAdmin, clientIpHash } from "../_lib/http.js";
import { createLimiter } from "../_lib/limiter.js";
import { STATUSES, csvCell } from "../_lib/validate.js";

// Keep in sync with the SELECT lists below.
const COLS = ["id", "created_at", "kind", "role", "name", "phone", "email", "business", "city", "product", "message", "page", "status"];

const deny = () => json(401, { ok: false, error: "Unauthorised." }, { "www-authenticate": "Bearer" });

// Wrong keys per visitor per instance. The key is 24+ random characters, so
// guessing is hopeless anyway; this just stops anyone burning function time trying.
const badKeys = createLimiter({ max: 10, windowMs: 10 * 60_000 });

// Returns a Response to send back if the request is not allowed, else null.
function gate(request) {
  const ip = clientIpHash(request);
  if (checkAdmin(request)) return null;
  if (!badKeys(ip)) return json(429, { ok: false, error: "Too many attempts. Try again later." }, { "retry-after": "600" });
  return deny();
}

export async function GET(request) {
  const no = gate(request);
  if (no) return no;
  const u = new URL(request.url);
  const status = u.searchParams.get("status");
  const limit = Math.min(Math.max(parseInt(u.searchParams.get("limit") || "500", 10) || 500, 1), 5000);
  if (status && !STATUSES.includes(status)) return json(400, { ok: false, error: "Bad status." });

  const rows = await listLeads(status, limit);

  if (u.searchParams.get("format") === "csv") {
    const csv = [COLS.join(","), ...rows.map((r) => COLS.map((c) => csvCell(r[c])).join(","))].join("\r\n");
    const day = new Date().toISOString().slice(0, 10);
    return new Response("﻿" + csv, {
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": `attachment; filename="himalay-leads-${day}.csv"`,
        "cache-control": "no-store",
      },
    });
  }
  const counts = await countByStatus();
  return json(200, { ok: true, leads: rows, counts: Object.fromEntries(counts.map((c) => [c.status, c.n])) });
}

export async function PATCH(request) {
  const no = gate(request);
  if (no) return no;
  const parsed = await readJson(request);
  if (parsed.error) return json(parsed.status, { ok: false, error: parsed.error });
  const id = Number(parsed.body && parsed.body.id);
  const status = parsed.body && parsed.body.status;
  if (!Number.isInteger(id) || id < 1 || !STATUSES.includes(status)) return json(400, { ok: false, error: "Bad id or status." });
  const row = await setStatus(id, status);
  if (!row) return json(404, { ok: false, error: "Not found." });
  return json(200, { ok: true, lead: row });
}
