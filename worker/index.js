// Cloudflare Worker: static files come from Workers Static Assets; only /api/*
// and "/" run this code (assets.run_worker_first in wrangler.jsonc).
import { bindDb } from "../api/_lib/db.js";
import * as lead from "../api/lead.js";
import * as health from "../api/health.js";
import * as adminLeads from "../api/admin/leads.js";

const ROUTES = {
  "/api/lead": lead,
  "/api/health": health,
  "/api/admin/leads": adminLeads,
};

const API_HEADERS = {
  "x-robots-tag": "noindex",
  "cross-origin-resource-policy": "same-origin",
  "x-content-type-options": "nosniff",
  "strict-transport-security": "max-age=63072000; includeSubDomains; preload",
};

function withHeaders(res) {
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries(API_HEADERS)) out.headers.set(k, v);
  return out;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;
    // html_handling is "none" so .html URLs never redirect; serve the home page here.
    if (pathname === "/") return env.ASSETS.fetch(new Request(new URL("/index.html", url), request));
    const mod = ROUTES[pathname.replace(/\/+$/, "")];
    if (!mod) {
      if (pathname.startsWith("/api/")) return withHeaders(Response.json({ ok: false, error: "Not found." }, { status: 404 }));
      return env.ASSETS.fetch(request);
    }
    const handler = mod[request.method === "HEAD" ? "GET" : request.method];
    if (!handler) return withHeaders(Response.json({ ok: false, error: "Method not allowed." }, { status: 405 }));

    bindDb(env.DB);
    try {
      return withHeaders(await handler(request));
    } catch (err) {
      // Fail closed with a generic message; details go to Workers Logs only.
      console.error("api error", pathname, err && err.message);
      return withHeaders(Response.json({ ok: false, error: "Server error." }, { status: 500, headers: { "cache-control": "no-store" } }));
    }
  },
};
