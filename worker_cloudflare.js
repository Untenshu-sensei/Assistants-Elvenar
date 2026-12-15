const SITE = "https://untenshu-sensei.github.io";

function response(data, status, origin) {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization"
  };
  if (origin === SITE) {
    headers["Access-Control-Allow-Origin"] = SITE;
    headers["Vary"] = "Origin";
  }
  return new Response(JSON.stringify(data), { status, headers });
}

async function ensureSchema(DB) {
  await DB.batch([
    DB.prepare(`CREATE TABLE IF NOT EXISTS contributions_v2 (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      entity_id TEXT NOT NULL,
      level INTEGER NOT NULL,
      width INTEGER,
      height INTEGER,
      category TEXT,
      needs_road INTEGER,
      temp INTEGER,
      status TEXT NOT NULL DEFAULT 'pending',
      submitted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`),
    DB.prepare(`CREATE INDEX IF NOT EXISTS idx_contributions_v2_pending
      ON contributions_v2(status, entity_id, level)`),
    DB.prepare(`CREATE TABLE IF NOT EXISTS library_v2 (
      entity_id TEXT NOT NULL,
      level INTEGER NOT NULL,
      width INTEGER,
      height INTEGER,
      category TEXT,
      needs_road INTEGER,
      temp INTEGER,
      validated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY(entity_id, level)
    )`)
  ]);
}

function isAdmin(request, env) {
  const expected = env.ADMIN_PASSWORD;
  const supplied = (request.headers.get("Authorization") || "").replace(/^Bearer\\s+/i, "");
  return typeof expected === "string" && expected.length >= 16 && supplied === expected;
}
function nullableBoolean(v) { return v === true || v === 1 ? 1 : v === false || v === 0 ? 0 : null; }
function validDimension(v) {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isInteger(n) && n >= 1 && n <= 100 ? n : NaN;
}
function sameProposalSql() {
  return `entity_id = ? AND level = ? AND width IS ? AND height IS ?
    AND category IS ? AND needs_road IS ? AND temp IS ?`;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    if (request.method === "OPTIONS") {
      if (origin !== SITE) return new Response(null, { status: 403 });
      return new Response(null, { status: 204, headers: {
        "Access-Control-Allow-Origin": SITE,
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
        "Vary": "Origin"
      }});
    }
    if (origin && origin !== SITE) return response({ error: "Origine non autorisée." }, 403, origin);
    const url = new URL(request.url);
    if (url.pathname === "/health" && request.method === "GET")
      return response({ status: "ok", service: "Assistants Elvenar" }, 200, origin);
    if (!env.DB) return response({ error: "Base de données non reliée." }, 503, origin);

    try {
      await ensureSchema(env.DB);
      if (url.pathname === "/library" && request.method === "GET") {
        const result = await env.DB.prepare(
          `SELECT entity_id, level, width, height, category, needs_road, temp
           FROM library_v2 ORDER BY entity_id, level`
        ).all();
        return response({ buildings: result.results || [] }, 200, origin);
      }

      if (url.pathname === "/contributions" && request.method === "POST") {
        let data;
        try {
          const body = await request.text();
          if (body.length > 10000) return response({ error: "Envoi trop volumineux." }, 413, origin);
          data = JSON.parse(body);
        } catch { return response({ error: "Données invalides." }, 400, origin); }

        const entity_id = typeof data.entity_id === "string" ? data.entity_id.trim() : "";
        const level = Number(data.level);
        const width = validDimension(data.width), height = validDimension(data.height);
        const category = typeof data.category === "string" ? data.category.trim() : null;
        const needs_road = nullableBoolean(data.needs_road);
        const temp = nullableBoolean(data.temp);
        if (!entity_id || entity_id.length > 150 || !Number.isInteger(level) || level < 1 || level > 100 ||
            Number.isNaN(width) || Number.isNaN(height) ||
            (category !== null && category.length > 80) ||
            (width === null && height === null && !category && needs_road === null && temp === null) ||
            ((width === null) !== (height === null))) {
          return response({ error: "Caractéristiques du bâtiment invalides ou incomplètes." }, 400, origin);
        }
        await env.DB.prepare(
          `INSERT INTO contributions_v2
           (entity_id, level, width, height, category, needs_road, temp)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        ).bind(entity_id, level, width, height, category, needs_road, temp).run();
        return response({ success: true, message: "Proposition anonyme reçue." }, 200, origin);
      }

      if (url.pathname.startsWith("/admin/")) {
        if (!isAdmin(request, env)) return response({ error: "Accès administrateur refusé." }, 401, origin);
        if (url.pathname === "/admin/contributions" && request.method === "GET") {
          const result = await env.DB.prepare(
            `SELECT entity_id, level, width, height, category, needs_road, temp,
                    COUNT(*) AS supporters, MIN(submitted_at) AS first_submitted,
                    MAX(submitted_at) AS last_submitted
             FROM contributions_v2 WHERE status = 'pending'
             GROUP BY entity_id, level, width, height, category, needs_road, temp
             ORDER BY supporters DESC, entity_id, level`
          ).all();
          return response({ proposals: result.results || [] }, 200, origin);
        }
        if (url.pathname === "/admin/review" && request.method === "POST") {
          let data;
          try {
            const body = await request.text();
            if (body.length > 5000) return response({ error: "Envoi trop volumineux." }, 413, origin);
            data = JSON.parse(body);
          } catch { return response({ error: "Données invalides." }, 400, origin); }
          const entity_id = typeof data.entity_id === "string" ? data.entity_id : "";
          const level = Number(data.level), width = validDimension(data.width), height = validDimension(data.height);
          const category = typeof data.category === "string" ? data.category : null;
          const needs_road = nullableBoolean(data.needs_road), temp = nullableBoolean(data.temp);
          const action = data.action;
          if (!entity_id || !Number.isInteger(level) || Number.isNaN(width) || Number.isNaN(height) ||
              !["approve", "reject"].includes(action)) {
            return response({ error: "Demande de validation invalide." }, 400, origin);
          }
          const values = [entity_id, level, width, height, category, needs_road, temp];
          if (action === "reject") {
            const result = await env.DB.prepare(
              `UPDATE contributions_v2 SET status = 'rejected'
               WHERE ${sameProposalSql()} AND status = 'pending'`
            ).bind(...values).run();
            return response({ success: true, message: "Proposition refusée.", changes: result.meta?.changes || 0 }, 200, origin);
          }
          await env.DB.batch([
            env.DB.prepare(
              `INSERT INTO library_v2 (entity_id, level, width, height, category, needs_road, temp)
               VALUES (?, ?, ?, ?, ?, ?, ?)
               ON CONFLICT(entity_id, level) DO UPDATE SET
                 width = COALESCE(excluded.width, library_v2.width),
                 height = COALESCE(excluded.height, library_v2.height),
                 category = COALESCE(excluded.category, library_v2.category),
                 needs_road = COALESCE(excluded.needs_road, library_v2.needs_road),
                 temp = COALESCE(excluded.temp, library_v2.temp),
                 validated_at = CURRENT_TIMESTAMP`
            ).bind(...values),
            env.DB.prepare(
              `UPDATE contributions_v2 SET status = 'validated'
               WHERE ${sameProposalSql()} AND status = 'pending'`
            ).bind(...values)
          ]);
          return response({ success: true, message: "Donnée approuvée et publiée. Les propositions contradictoires restent à examiner." }, 200, origin);
        }
      }
      return response({ error: "Adresse inconnue." }, 404, origin);
    } catch (error) {
      return response({ error: "Erreur de base de données : " + String(error.message || error) }, 500, origin);
    }
  }
};
