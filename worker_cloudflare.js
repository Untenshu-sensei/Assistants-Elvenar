const SITE = "https://untenshu-sensei.github.io";

function json(data, status, origin) {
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
function csv(value) {
  if (value === null || value === undefined) return "";
  const s = String(value);
  return /[;"\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
function isAdmin(request, env) {
  const expected = env.ADMIN_PASSWORD;
  const supplied = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  return typeof expected === "string" && expected.length >= 16 && supplied === expected;
}
function nullableBoolean(v) {
  return v === true || v === 1 || v === "1" ? 1 :
    v === false || v === 0 || v === "0" ? 0 : null;
}
function validDimension(v) {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isInteger(n) && n >= 1 && n <= 100 ? n : NaN;
}
async function ensureSchema(DB) {
  await DB.prepare(`CREATE TABLE IF NOT EXISTS contributions_v2 (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    entity_id TEXT NOT NULL,
    name_en TEXT,
    name_fr TEXT,
    submission_key TEXT,
    level INTEGER NOT NULL,
    width INTEGER,
    height INTEGER,
    category TEXT,
    needs_road INTEGER,
    temp INTEGER,
    stage INTEGER,
    status TEXT NOT NULL DEFAULT 'pending',
    submitted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`).run();
  const info = await DB.prepare("PRAGMA table_info(contributions_v2)").all();
  const columns = (info.results || []).map(c => c.name);
  if (!columns.includes("name_en")) await DB.prepare("ALTER TABLE contributions_v2 ADD COLUMN name_en TEXT").run();
  if (!columns.includes("name_fr")) await DB.prepare("ALTER TABLE contributions_v2 ADD COLUMN name_fr TEXT").run();
  if (!columns.includes("submission_key")) await DB.prepare("ALTER TABLE contributions_v2 ADD COLUMN submission_key TEXT").run();
  if (!columns.includes("stage")) await DB.prepare("ALTER TABLE contributions_v2 ADD COLUMN stage INTEGER").run();
  await DB.prepare("CREATE UNIQUE INDEX IF NOT EXISTS idx_contributions_v2_submission_key ON contributions_v2(submission_key) WHERE submission_key IS NOT NULL").run();
}
function csvResponse(rows) {
  const headers = ["id","entity_id","name_en","name_fr","level","stage","width","height","category","needs_road","temp","submitted_at"];
  const lines = [headers.join(";")];
  for (const row of rows) {
    lines.push(headers.map(h => csv(row[h])).join(";"));
  }
  return new Response("\uFEFF" + lines.join("\r\n") + "\r\n", {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="contributions_elvenar.csv"',
      "Cache-Control": "no-store"
    }
  });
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
    if (origin && origin !== SITE) return json({ error: "Origine non autorisée." }, 403, origin);
    const url = new URL(request.url);
    if (url.pathname === "/health" && request.method === "GET")
      return json({ status: "ok", version: 2, service: "Réception des fiches Assistants Elvenar" }, 200, origin);
    if (!env.DB) return json({ error: "Base de réception non reliée." }, 503, origin);

    try {
      await ensureSchema(env.DB);

      if (url.pathname === "/contributions" && request.method === "POST") {
        let data;
        try {
          const body = await request.text();
          if (body.length > 10000) return json({ error: "Envoi trop volumineux." }, 413, origin);
          data = JSON.parse(body);
        } catch { return json({ error: "Données invalides." }, 400, origin); }

        const entity_id = typeof data.entity_id === "string" ? data.entity_id.trim() : "";
        const name_en = typeof data.name_en === "string" && data.name_en.trim() ? data.name_en.trim() : null;
        const name_fr = typeof data.name_fr === "string" && data.name_fr.trim() ? data.name_fr.trim() : null;
        const submission_key = typeof data.submission_key === "string" && data.submission_key.trim() ? data.submission_key.trim() : null;
        const level = Number(data.level);
        const width = validDimension(data.width), height = validDimension(data.height);
        const category = typeof data.category === "string" && data.category.trim() ? data.category.trim() : null;
        const needs_road = nullableBoolean(data.needs_road);
        const temp = nullableBoolean(data.temp);
        const stage = data.stage === null || data.stage === undefined || data.stage === "" ? null : Number(data.stage);

        if (!entity_id || entity_id.length > 150 ||
            (name_en !== null && name_en.length > 250) ||
            (name_fr !== null && name_fr.length > 250) ||
            (submission_key !== null && submission_key.length > 120) ||
            !Number.isInteger(level) || level < 1 || level > 100 ||
            (stage !== null && (!Number.isInteger(stage) || stage < 1 || stage > 100)) ||
            Number.isNaN(width) || Number.isNaN(height) ||
            (category !== null && category.length > 100) ||
            ((width === null) !== (height === null))) {
          return json({ error: "Données de fiche invalides." }, 400, origin);
        }

        await env.DB.prepare(
          `INSERT INTO contributions_v2
           (entity_id, name_en, name_fr, submission_key, level, width, height, category, needs_road, temp, stage)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT DO UPDATE SET
             entity_id = excluded.entity_id,
             name_en = COALESCE(excluded.name_en, contributions_v2.name_en),
             name_fr = COALESCE(excluded.name_fr, contributions_v2.name_fr),
             level = excluded.level,
             width = COALESCE(excluded.width, contributions_v2.width),
             height = COALESCE(excluded.height, contributions_v2.height),
             category = COALESCE(excluded.category, contributions_v2.category),
             needs_road = COALESCE(excluded.needs_road, contributions_v2.needs_road),
             temp = COALESCE(excluded.temp, contributions_v2.temp),
             stage = COALESCE(excluded.stage, contributions_v2.stage),
             submitted_at = CURRENT_TIMESTAMP`
        ).bind(entity_id, name_en, name_fr, submission_key, level, width, height, category, needs_road, temp, stage).run();

        return json({ success: true, message: "Fiche reçue et conservée." }, 200, origin);
      }

      if (url.pathname === "/admin/contributions" && request.method === "GET") {
        if (!isAdmin(request, env)) return json({ error: "Accès administrateur refusé." }, 401, origin);
        const result = await env.DB.prepare(
          `SELECT id, entity_id, name_en, name_fr, level, stage, width, height, category, needs_road, temp, submitted_at
           FROM contributions_v2 ORDER BY id ASC`
        ).all();
        return json({ rows: result.results || [] }, 200, origin);
      }

      if (url.pathname === "/admin/export.csv" && request.method === "GET") {
        if (!isAdmin(request, env)) return json({ error: "Accès administrateur refusé." }, 401, origin);
        const result = await env.DB.prepare(
          `SELECT id, entity_id, name_en, name_fr, level, stage, width, height, category, needs_road, temp, submitted_at
           FROM contributions_v2 ORDER BY id ASC`
        ).all();
        return csvResponse(result.results || []);
      }

      return json({ error: "Adresse inconnue." }, 404, origin);
    } catch (error) {
      return json({ error: "Erreur de réception : " + String(error.message || error) }, 500, origin);
    }
  }
};