// Accesso con Google (OAuth 2.0 "authorization code" + PKCE), senza librerie esterne.
// Variabili d'ambiente su Netlify: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, SESSION_SECRET.
//
//   GET  /api/auth/login     → manda alla pagina di Google per scegliere l'account
//   GET  /api/auth/callback  → Google torna qui: si crea la sessione (cookie di 60 giorni) e si torna al gioco
//   GET  /api/auth/me        → {sub,name,email} del giocatore, oppure 401
//   POST /api/auth/logout    → chiude la sessione
//
// Accesso col telefono (per chi gioca col controller: la pagina di Google non si comanda col pad):
//   POST /api/auth/pair              → {code, tok, exp}: il gioco mostra il codice (e il QR) e tiene tok segreto
//   GET  /api/auth/login?abbina=CODE → dal telefono: accesso con Google; al ritorno la sessione va nel codice
//   GET  /api/auth/pair?code=CODE    → il gioco chiede (intestazione x-tok) se il telefono ha finito:
//                                      {wait:true}, oppure {ok:true} con il cookie di sessione; 410 se scaduto
// I codici stanno 10 minuti nell'archivio Blobs "abbinamenti" e si cancellano appena usati.
import { getStore } from "@netlify/blobs";
import { SESS, SESSION_DAYS, out, b64u, ub64, rand, sign, verify, cookies, setCookie, getUser } from "../lib/session.mjs";

const TMP = "pdl_oauth"; // cookie temporaneo con state e verifier PKCE (10 minuti)
const ISS = ["accounts.google.com", "https://accounts.google.com"];
const PAIR_MS = 10 * 60e3;
const PAIR_ABC = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // niente 0/O e 1/I: si legge e si scrive senza errori
const pairCode = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => PAIR_ABC[b % PAIR_ABC.length]).join("");
const pairStore = () => getStore({ name: "abbinamenti", consistency: "strong" });
const okCode = (c) => new RegExp("^[" + PAIR_ABC + "]{6}$").test(c);
// confronto a tempo costante del segreto del gioco
const same = (a, b) => { a = String(a || ""); b = String(b || ""); if (a.length !== b.length || !a) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };

const go = (to, set) => {
  const h = new Headers({ location: to, "cache-control": "no-store" });
  (set || []).forEach((c) => h.append("set-cookie", c));
  return new Response(null, { status: 302, headers: h });
};

export default async (req, context) => {
  const op = String((context.params && context.params.op) || "");
  const url = new URL(req.url);
  const redirectUri = url.origin + "/api/auth/callback";
  const clientId = process.env.GOOGLE_CLIENT_ID || "";
  const secret = process.env.GOOGLE_CLIENT_SECRET || "";

  if (op === "me" && req.method === "GET") {
    const u = await getUser(req);
    return u ? out({ sub: u.sub, name: u.name, email: u.email }) : out({ error: "accesso richiesto" }, 401);
  }

  if (op === "logout" && req.method === "POST") {
    return out({ ok: true }, 200, [setCookie(req, SESS, "", 0)]);
  }

  if (op === "pair" && req.method === "POST") {
    if (!clientId || !secret || !process.env.SESSION_SECRET) return out({ error: "config" }, 503);
    const store = pairStore();
    // pulizia: i codici scaduti e mai ritirati se ne vanno qui
    try {
      const { blobs } = await store.list();
      for (const b of blobs || []) { const m = await store.getMetadata(b.key); if (!m || !(m.metadata && m.metadata.exp > Date.now())) await store.delete(b.key); }
    } catch (_) {}
    const tok = rand(), exp = Date.now() + PAIR_MS;
    for (let i = 0; i < 5; i++) {
      const code = pairCode();
      const r = await store.setJSON(code, { tok, exp, sess: null }, { metadata: { exp }, onlyIfNew: true });
      if (!(r && r.modified === false)) return out({ code, tok, exp });
    }
    return out({ error: "riprova" }, 503);
  }

  if (op === "pair" && req.method === "GET") {
    const code = String(url.searchParams.get("code") || "").toUpperCase();
    if (!okCode(code)) return out({ error: "codice non valido" }, 400);
    const store = pairStore();
    const p = await store.get(code, { type: "json" });
    if (!p || !same(p.tok, req.headers.get("x-tok"))) return out({ error: "codice inesistente" }, 410);
    if (!(p.exp > Date.now())) { await store.delete(code); return out({ error: "codice scaduto" }, 410); }
    if (!p.sess) return out({ wait: true });
    await store.delete(code);
    const u = await verify(p.sess);
    if (!u) return out({ error: "codice scaduto" }, 410);
    return out({ ok: true, name: u.name }, 200, [setCookie(req, SESS, p.sess, SESSION_DAYS * 86400)]);
  }

  if (op === "login" && req.method === "GET") {
    if (!clientId || !secret || !process.env.SESSION_SECRET) return go("/?accesso=config");
    const pair = String(url.searchParams.get("abbina") || "").toUpperCase();
    if (pair && !okCode(pair)) return go("/?accesso=codice");
    const state = rand(), verifier = rand(48);
    const challenge = b64u(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
    const tmp = await sign({ state, verifier, pair: pair || undefined, exp: Date.now() + 10 * 60e3 });
    const g = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    g.search = new URLSearchParams({
      client_id: clientId, redirect_uri: redirectUri, response_type: "code", scope: "openid email profile",
      state, code_challenge: challenge, code_challenge_method: "S256", prompt: "select_account",
    }).toString();
    return go(g.toString(), [setCookie(req, TMP, tmp, 600)]);
  }

  if (op === "callback" && req.method === "GET") {
    const clear = setCookie(req, TMP, "", 0);
    if (url.searchParams.get("error")) return go("/?accesso=annullato", [clear]);
    const tmp = await verify(cookies(req)[TMP]);
    const code = url.searchParams.get("code");
    if (!tmp || !code || tmp.state !== url.searchParams.get("state")) return go("/?accesso=errore", [clear]);
    let claims = null;
    try {
      const r = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          code, client_id: clientId, client_secret: secret, redirect_uri: redirectUri,
          grant_type: "authorization_code", code_verifier: tmp.verifier,
        }),
      });
      if (!r.ok) return go("/?accesso=errore", [clear]);
      const j = await r.json();
      // l'id_token arriva direttamente da Google in https: basta controllarne i campi (OpenID Connect, 3.1.3.7)
      claims = JSON.parse(new TextDecoder().decode(ub64(String(j.id_token || "").split(".")[1] || "")));
    } catch (_) { return go("/?accesso=errore", [clear]); }
    if (!claims || claims.aud !== clientId || !ISS.includes(claims.iss) || !(claims.exp * 1000 > Date.now()) || !claims.sub)
      return go("/?accesso=errore", [clear]);
    const email = String(claims.email || "").slice(0, 120);
    const name = String(claims.given_name || claims.name || email.split("@")[0] || "Astronauta").slice(0, 40);
    const sess = await sign({ sub: String(claims.sub), name, email, exp: Date.now() + SESSION_DAYS * 864e5 });
    const set = [clear, setCookie(req, SESS, sess, SESSION_DAYS * 86400)];
    if (tmp.pair) {
      // accesso fatto dal telefono per un altro schermo: la sessione va nel codice, il gioco la ritira
      const store = pairStore();
      const r = await store.getWithMetadata(tmp.pair, { type: "json" });
      const p = r && r.data;
      if (!p || !(p.exp > Date.now())) return go("/?accesso=codice", set);
      if (!p.sess) {
        const w = await store.setJSON(tmp.pair, Object.assign({}, p, { sess }), { metadata: r.metadata || { exp: p.exp }, onlyIfMatch: r.etag });
        if (w && w.modified === false) return go("/?accesso=codice", set);
      }
      return go("/?accesso=abbinato", set);
    }
    return go("/?accesso=ok", set);
  }

  return out({ error: "richiesta non valida" }, 404);
};

export const config = { path: "/api/auth/:op" };
