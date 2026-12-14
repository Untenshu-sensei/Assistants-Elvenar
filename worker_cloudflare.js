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

async function hashPseudo(pseudo) {
  const bytes = new TextEncoder().encode(pseudo.normalize("NFC").trim().toLowerCase());
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, "0")).join("");
}

function sameVariantSql() {
  return `entity_id = ? AND level = ? AND width = ? AND height = ?
    AND category = ? AND needs_road = ?`;
}

function isAdmin(request, env) {
  const expected = env.ADMIN_PASSWORD;
  const supplied = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  return typeof expected === "string" && expected.length >= 16 && supplied === expected;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");

    if (request.method === "OPTIONS") {
      if (origin !== SITE) return new Response(null, { status: 403 });
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": SITE,
          "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type, Authorization",
          "Vary": "Origin"
        }
      });
    }
    if (origin && origin !== SITE) return response({ error: "Origine non autorisée." }, 403, origin);

    const url = new URL(request.url);
    if (url.pathname === "/health" && request.method === "GET") {
      return response({ status: "ok", service: "Assistants Elvenar" }, 200, origin);
    }
    if (!env.DB) return response({ error: "Base de données non reliée." }, 503, origin);

    if (url.pathname === "/library" && request.method === "GET") {
      const result = await env.DB.prepare(
        `SELECT entity_id, level, width, height, category, needs_road
         FROM library ORDER BY entity_id, level`
      ).all();
      return response({ buildings: result.results || [] }, 200, origin);
    }

    if (url.pathname === "/contributions" && request.method === "POST") {
      let data;
      try {
        const body = await request.text();
        if (body.length > 10000) return response({ error: "Envoi trop volumineux." }, 413, origin);
        data = JSON.parse(body);
      } catch {
        return response({ error: "Données invalides." }, 400, origin);
      }

      const pseudo = typeof data.pseudo === "string" ? data.pseudo.trim() : "";
      if (!pseudo || pseudo.length > 40) return response({ error: "Pseudo obligatoire (40 caractères maximum)." }, 400, origin);

      const entity_id = typeof data.entity_id === "string" ? data.entity_id.trim() : "";
      const level = Number(data.level), width = Number(data.width), height = Number(data.height);
      const category = typeof data.category === "string" ? data.category.trim() : "";
      const needs_road = data.needs_road === true ? 1 : data.needs_road === false ? 0 : -1;
      if (!entity_id || entity_id.length > 150 || !Number.isInteger(level) || level < 1 ||
          !Number.isInteger(width) || width < 1 || width > 100 ||
          !Number.isInteger(height) || height < 1 || height > 100 ||
          !category || category.length > 80 || needs_road === -1) {
        return response({ error: "Caractéristiques du bâtiment invalides." }, 400, origin);
      }

      const contributor_hash = await hashPseudo(pseudo);
      await env.DB.prepare(
        `INSERT OR IGNORE INTO contributions
         (entity_id, level, width, height, category, needs_road, contributor_hash)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      ).bind(entity_id, level, width, height, category, needs_road, contributor_hash).run();
      return response({ success: true, message: "Proposition reçue." }, 200, origin);
    }

    if (url.pathname.startsWith("/admin/")) {
      if (!isAdmin(request, env)) return response({ error: "Accès administrateur refusé." }, 401, origin);

      if (url.pathname === "/admin/contributions" && request.method === "GET") {
        const result = await env.DB.prepare(
          `SELECT entity_id, level, width, height, category, needs_road,
                  COUNT(DISTINCT contributor_hash) AS supporters,
                  MIN(submitted_at) AS first_submitted,
                  MAX(submitted_at) AS last_submitted
           FROM contributions
           WHERE status = 'pending'
           GROUP BY entity_id, level, width, height, category, needs_road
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
        } catch {
          return response({ error: "Données invalides." }, 400, origin);
        }
        const entity_id = typeof data.entity_id === "string" ? data.entity_id : "";
        const level = Number(data.level), width = Number(data.width), height = Number(data.height);
        const category = typeof data.category === "string" ? data.category : "";
        const needs_road = data.needs_road === true ? 1 : data.needs_road === false ? 0 : -1;
        const action = data.action;
        if (!entity_id || !Number.isInteger(level) || !Number.isInteger(width) ||
            !Number.isInteger(height) || !category || needs_road === -1 ||
            !["approve", "reject"].includes(action)) {
          return response({ error: "Demande de validation invalide." }, 400, origin);
        }

        const values = [entity_id, level, width, height, category, needs_road];
        if (action === "reject") {
          const result = await env.DB.prepare(
            `UPDATE contributions SET status = 'rejected'
             WHERE ${sameVariantSql()} AND status = 'pending'`
          ).bind(...values).run();
          return response({ success: true, message: "Proposition refusée.", changes: result.meta?.changes || 0 }, 200, origin);
        }

        const statements = [
          env.DB.prepare(
            `INSERT INTO library (entity_id, level, width, height, category, needs_road)
             VALUES (?, ?, ?, ?, ?, ?)
             ON CONFLICT(entity_id, level) DO UPDATE SET
               width = excluded.width, height = excluded.height,
               category = excluded.category, needs_road = excluded.needs_road,
               validated_at = CURRENT_TIMESTAMP`
          ).bind(...values),
          env.DB.prepare(
            `UPDATE contributions SET status = 'validated'
             WHERE ${sameVariantSql()} AND status = 'pending'`
          ).bind(...values),
          env.DB.prepare(
            `UPDATE contributions SET status = 'rejected'
             WHERE entity_id = ? AND level = ? AND status = 'pending'
               AND NOT (width = ? AND height = ? AND category = ? AND needs_road = ?)`
          ).bind(entity_id, level, width, height, category, needs_road)
        ];
        await env.DB.batch(statements);
        return response({ success: true, message: "Donnée approuvée et publiée dans la bibliothèque." }, 200, origin);
      }
    }

    return response({ error: "Adresse inconnue." }, 404, origin);
  }
};
