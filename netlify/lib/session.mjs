// Sessione dei giocatori: un cookie firmato (HMAC-SHA256 con la variabile d'ambiente SESSION_SECRET).
// Dentro c'è solo {sub, name, email, exp}: sub è l'identificativo Google dell'account e fa da chiave delle partite.
// Usato da netlify/functions/auth.mjs, saves.mjs e room.mjs. Nessuna dipendenza: basta Web Crypto.

export const SESS = "pdl_sess";
export const SESSION_DAYS = 60;
const enc = new TextEncoder();

export const JSON_H = { "content-type": "application/json", "cache-control": "no-store" };
export const out = (o, status = 200, extra) => {
  const h = new Headers(JSON_H);
  (extra || []).forEach((c) => h.append("set-cookie", c));
  return new Response(JSON.stringify(o), { status, headers: h });
};
export const num = (v) => (Number.isFinite(+v) ? +v : 0);
export const txt = (v, n) => { try { return decodeURIComponent(String(v || "")).slice(0, n); } catch (_) { return ""; } };

export function b64u(buf) {
  const u8 = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = "";
  for (let i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function ub64(s) {
  s = String(s).replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
}
export const rand = (n = 24) => b64u(crypto.getRandomValues(new Uint8Array(n)));

let keyP = null;
function key() {
  const s = process.env.SESSION_SECRET || "";
  if (s.length < 16) throw new Error("SESSION_SECRET mancante o troppo corta");
  if (!keyP) keyP = crypto.subtle.importKey("raw", enc.encode(s), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
  return keyP;
}
// firma un oggetto con scadenza (exp in millisecondi)
export async function sign(obj) {
  const p = b64u(enc.encode(JSON.stringify(obj)));
  const sig = await crypto.subtle.sign("HMAC", await key(), enc.encode(p));
  return p + "." + b64u(sig);
}
// verifica la firma e la scadenza; null se il token non è valido
export async function verify(tok) {
  try {
    if (!tok || typeof tok !== "string") return null;
    const [p, s] = tok.split(".");
    if (!p || !s) return null;
    if (!(await crypto.subtle.verify("HMAC", await key(), ub64(s), enc.encode(p)))) return null;
    const o = JSON.parse(new TextDecoder().decode(ub64(p)));
    return o && o.exp > Date.now() ? o : null;
  } catch (_) { return null; }
}
export function cookies(req) {
  const o = {};
  (req.headers.get("cookie") || "").split(";").forEach((kv) => {
    const i = kv.indexOf("=");
    if (i > 0) o[kv.slice(0, i).trim()] = kv.slice(i + 1).trim();
  });
  return o;
}
// cookie solo per il sito (HttpOnly: il gioco non lo legge), Secure quando il sito è in https
export function setCookie(req, name, val, maxAge) {
  const secure = new URL(req.url).protocol === "https:";
  return `${name}=${val}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure ? "; Secure" : ""}`;
}
// il giocatore che ha fatto l'accesso, oppure null
export async function getUser(req) {
  const u = await verify(cookies(req)[SESS]);
  return u && typeof u.sub === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(u.sub) ? u : null;
}
