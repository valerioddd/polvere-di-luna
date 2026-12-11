// Salvataggio online delle stanze co-op (Netlify Functions + Netlify Blobs).
// Ogni stanza è un file compresso nell'archivio "stanze", con chiave = codice di 6 caratteri.
// I metadati tengono la versione (rev): si scrive solo partendo dalla versione attuale,
// così due dispositivi non possono sovrascriversi a vicenda. Serve l'accesso con Google (cookie di sessione).
//
//   GET  /api/room/CODICE?meta=1   → metadati in JSON, oppure 404 se la stanza non esiste
//   GET  /api/room/CODICE          → il mondo compresso; metadati nell'intestazione x-meta
//   PUT  /api/room/CODICE?base=N   → salva partendo dalla versione N (0 = stanza nuova)
//                                    200 con i nuovi metadati, 409 se online c'è un'altra versione
import { getStore } from "@netlify/blobs";
import { getUser } from "../lib/session.mjs";

const MAX = 4 * 1024 * 1024; // 4 MB: una stanza compressa pesa molto meno
const JSON_H = { "content-type": "application/json", "cache-control": "no-store" };
const out = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: JSON_H });
const num = (v) => (Number.isFinite(+v) ? +v : 0);
const txt = (v, n) => { try { return decodeURIComponent(String(v || "")).slice(0, n); } catch (_) { return ""; } };

export default async (req, context) => {
  const code = String((context.params && context.params.code) || "").toUpperCase();
  if (!(await getUser(req))) return out({ error: "accesso richiesto" }, 401);
  if (!/^[A-Z0-9]{6}$/.test(code)) return out({ error: "codice non valido" }, 400);
  const store = getStore({ name: "stanze", consistency: "strong" });
  const url = new URL(req.url);

  if (req.method === "GET") {
    if (url.searchParams.has("meta")) {
      const m = await store.getMetadata(code);
      return m ? out(m.metadata || {}) : out({ error: "stanza inesistente" }, 404);
    }
    const r = await store.getWithMetadata(code, { type: "arrayBuffer" });
    if (!r) return out({ error: "stanza inesistente" }, 404);
    return new Response(r.data, {
      headers: {
        "content-type": "application/octet-stream",
        "cache-control": "no-store",
        "x-meta": encodeURIComponent(JSON.stringify(r.metadata || {})),
      },
    });
  }

  if (req.method === "PUT") {
    if (num(req.headers.get("content-length")) > MAX) return out({ error: "troppo grande" }, 413);
    const body = await req.arrayBuffer();
    if (!body.byteLength || body.byteLength > MAX) return out({ error: "dimensione non valida" }, 413);
    const base = Math.max(0, Math.floor(num(url.searchParams.get("base"))));
    const cur = await store.getMetadata(code);
    const curRev = cur ? num(cur.metadata && cur.metadata.rev) : 0;
    if (curRev !== base) return out({ error: "conflitto", meta: cur ? cur.metadata : null }, 409);
    const meta = {
      rev: base + 1,
      time: Math.round(num(req.headers.get("x-time"))),
      pct: Math.round(num(req.headers.get("x-pct")) * 10) / 10,
      by: txt(req.headers.get("x-by"), 24),
      at: Date.now(),
      enc: req.headers.get("x-enc") === "gzip" ? "gzip" : "raw",
    };
    // scrittura condizionata: va a buon fine solo se nel frattempo nessun altro ha salvato
    const opt = { metadata: meta };
    if (cur && cur.etag) opt.onlyIfMatch = cur.etag; else opt.onlyIfNew = true;
    const res = await store.set(code, body, opt);
    if (res && res.modified === false) {
      const now = await store.getMetadata(code);
      return out({ error: "conflitto", meta: now ? now.metadata : null }, 409);
    }
    return out(meta);
  }

  return out({ error: "metodo non permesso" }, 405);
};

export const config = { path: "/api/room/:code" };
