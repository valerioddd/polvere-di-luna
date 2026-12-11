// Accesso con Google (OAuth 2.0 "authorization code" + PKCE), senza librerie esterne.
// Variabili d'ambiente su Netlify: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, SESSION_SECRET.
//
//   GET  /api/auth/login     → manda alla pagina di Google per scegliere l'account
//   GET  /api/auth/callback  → Google torna qui: si crea la sessione (cookie di 60 giorni) e si torna al gioco
//   GET  /api/auth/me        → {sub,name,email} del giocatore, oppure 401
//   POST /api/auth/logout    → chiude la sessione
import { SESS, SESSION_DAYS, out, b64u, ub64, rand, sign, verify, cookies, setCookie, getUser } from "../lib/session.mjs";

const TMP = "pdl_oauth"; // cookie temporaneo con state e verifier PKCE (10 minuti)
const ISS = ["accounts.google.com", "https://accounts.google.com"];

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

  if (op === "login" && req.method === "GET") {
    if (!clientId || !secret || !process.env.SESSION_SECRET) return go("/?accesso=config");
    const state = rand(), verifier = rand(48);
    const challenge = b64u(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
    const tmp = await sign({ state, verifier, exp: Date.now() + 10 * 60e3 });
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
    return go("/?accesso=ok", [clear, setCookie(req, SESS, sess, SESSION_DAYS * 86400)]);
  }

  return out({ error: "richiesta non valida" }, 404);
};

export const config = { path: "/api/auth/:op" };
