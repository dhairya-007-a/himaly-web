-- Himalay leads (Cloudflare D1 / SQLite).
-- Apply:  npx wrangler d1 migrations apply himalay-leads --remote
CREATE TABLE IF NOT EXISTS leads (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at  TEXT NOT NULL,                      -- ISO-8601 UTC, set by the Worker
  kind        TEXT NOT NULL CHECK (kind IN ('distributor', 'catalogue')),
  role        TEXT CHECK (role IN ('Distributor', 'Dealer', 'Customer')),
  name        TEXT NOT NULL CHECK (length(name) BETWEEN 2 AND 80),
  phone       TEXT NOT NULL CHECK (length(phone) BETWEEN 8 AND 16),
  email       TEXT CHECK (length(email) <= 120),
  business    TEXT CHECK (length(business) <= 120),
  city        TEXT CHECK (length(city) <= 80),
  product     TEXT CHECK (length(product) <= 120),
  message     TEXT CHECK (length(message) <= 2000),
  page        TEXT CHECK (length(page) <= 200),
  ip_hash     TEXT,                               -- salted SHA-256, never the raw IP
  user_agent  TEXT,
  status      TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'closed', 'spam'))
);

CREATE INDEX IF NOT EXISTS leads_created_idx ON leads (created_at DESC);
CREATE INDEX IF NOT EXISTS leads_status_idx  ON leads (status, created_at DESC);
CREATE INDEX IF NOT EXISTS leads_ip_idx      ON leads (ip_hash, created_at DESC);
CREATE INDEX IF NOT EXISTS leads_phone_idx   ON leads (phone, created_at DESC);
