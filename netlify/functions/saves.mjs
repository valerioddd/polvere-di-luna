// Partite salvate nell'account Google del giocatore (Netlify Functions + Netlify Blobs).
// Archivio "giocatori", chiave u/<sub>/<id>: il mondo compresso, come le stanze. Serve l'accesso (cookie di sessione).
// I metadati tengono nome, tipo (solo/stanza), avanzamento e versione (rev): si scrive solo partendo
// dalla versione attuale, così due dispositivi non si sovrascrivono a vicenda.
//
//   GET    /api/saves             → {saves:[metadati con id]} di tutte le partite dell'account
//   GET    /api/saves/ID          → la partita compressa; metadati nell'intestazione x-meta
//   PUT    /api/saves/ID?base=N   → salva partendo dalla versione N (0 = partita nuova); 409 se online ce n'è un'altra
//   DELETE /api/saves/ID          → cancella la partita
import { getStore } from "@netlify/blobs";
import { out, num, txt, getUser } from "../lib/session.mjs";

const MAX = 4 * 1024 * 1024; // 4 MB per partita: compressa ne pesa circa 300 KB
const MAX_SAVES = 30;         // partite e stanze per account

export default async (req, context) => {
  const u = await getUser(req);
  if (!u) return out({ error: "accesso richiesto" }, 401);
  const store = getStore({ name: "giocatori", consistency: "strong" });
  const pre = "u/" + u.sub + "/";
  const id = String((context.params && context.params.id) || "");
  const url = new URL(req.url);

  if (!id) {
    if (req.method !== "GET") return out({ error: "metodo non permesso" }, 405);
    const { blobs } = await store.list({ prefix: pre });
    const saves = (await Promise.all(blobs.map(async (b) => {
      const m = await store.getMetadata(b.key);
      return m ? Object.assign({}, m.metadata || {}, { id: b.key.slice(pre.length) }) : null;
    }))).filter(Boolean).sort((a, b) => (b.at || 0) - (a.at || 0));
    return out({ saves });
  }
  if (!/^[A-Za-z0-9_-]{1,24}$/.test(id)) return out({ error: "partita non valida" }, 400);
  const key = pre + id;

  if (req.method === "GET") {
    const r = await store.getWithMetadata(key, { type: "arrayBuffer" });
    if (!r) return out({ error: "partita inesistente" }, 404);
    return new Response(r.data, {
      headers: {
        "content-type": "application/octet-stream",
        "cache-control": "no-store",
        "x-meta": encodeURIComponent(JSON.stringify(Object.assign({}, r.metadata || {}, { id }))),
      },
    });
  }

  if (req.method === "DELETE") {
    await store.delete(key);
    return out({ ok: true });
  }

  if (req.method === "PUT") {
    if (num(req.headers.get("content-length")) > MAX) return out({ error: "troppo grande" }, 413);
    const body = await req.arrayBuffer();
    if (!body.byteLength || body.byteLength > MAX) return out({ error: "dimensione non valida" }, 413);
    const base = Math.max(0, Math.floor(num(url.searchParams.get("base"))));
    const cur = await store.getMetadata(key);
    const curRev = cur ? num(cur.metadata && cur.metadata.rev) : 0;
    if (curRev !== base) return out({ error: "conflitto", meta: cur ? Object.assign({}, cur.metadata, { id }) : null }, 409);
    if (!cur) {
      const { blobs } = await store.list({ prefix: pre });
      if (blobs.length >= MAX_SAVES) return out({ error: "troppe partite", max: MAX_SAVES }, 403);
    }
    const meta = {
      rev: base + 1,
      name: txt(req.headers.get("x-name"), 40) || "Astronauta",
      kind: req.headers.get("x-kind") === "room" ? "room" : "solo",
      time: Math.round(num(req.headers.get("x-time"))),
      pct: Math.round(num(req.headers.get("x-pct")) * 10) / 10,
      money: Math.round(num(req.headers.get("x-money"))),
      at: Date.now(),
      enc: req.headers.get("x-enc") === "gzip" ? "gzip" : "raw",
    };
    // scrittura condizionata: va a buon fine solo se nel frattempo nessun altro dispositivo ha salvato
    const opt = { metadata: meta };
    if (cur && cur.etag) opt.onlyIfMatch = cur.etag; else opt.onlyIfNew = true;
    const res = await store.set(key, body, opt);
    if (res && res.modified === false) {
      const now = await store.getMetadata(key);
      return out({ error: "conflitto", meta: now ? Object.assign({}, now.metadata, { id }) : null }, 409);
    }
    return out(Object.assign({}, meta, { id }));
  }

  return out({ error: "metodo non permesso" }, 405);
};

export const config = { path: ["/api/saves", "/api/saves/:id"] };
