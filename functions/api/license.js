// Cloudflare Pages Function: /api/license
// GET  ?key=FT-XXXX-XXXX-XXXX  -> { valid: true|false }
// POST { count } + x-admin-key -> { keys: [...] }   (owner mints keys)
// Secret: LICENSE_SECRET on the Pages project. Keys are HMAC-signed,
// so no database is needed: payload + signature verify statelessly.

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O/1/I/L

const json = (o, status = 200) =>
  new Response(JSON.stringify(o), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

async function sign(payload, secret) {
  const keyData = new TextEncoder().encode(secret);
  const key = await crypto.subtle.importKey("raw", keyData, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode("ftpro:" + payload)));
  let sig = "";
  for (let i = 0; i < 4; i++) sig += ALPHABET[mac[i] % ALPHABET.length];
  return sig;
}

function normalize(raw) {
  return String(raw || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export async function onRequestGet({ request, env }) {
  if (!env.LICENSE_SECRET) return json({ valid: false, error: "not_configured" }, 503);
  const flat = normalize(new URL(request.url).searchParams.get("key")); // FTXXXXXXXXSSSS
  if (!flat.startsWith("FT") || flat.length !== 14) return json({ valid: false });
  const payload = flat.slice(2, 10);
  const sig = flat.slice(10);
  const expect = await sign(payload, env.LICENSE_SECRET);
  return json({ valid: sig === expect });
}

export async function onRequestPost({ request, env }) {
  if (!env.LICENSE_SECRET || !env.ADMIN_PASSWORD) return json({ error: "not_configured" }, 503);
  if ((request.headers.get("x-admin-key") || "") !== env.ADMIN_PASSWORD)
    return json({ error: "unauthorized" }, 401);
  let count = 1;
  try {
    const body = await request.json();
    count = Math.min(20, Math.max(1, parseInt(body.count, 10) || 1));
  } catch {}
  const keys = [];
  const rnd = new Uint8Array(8 * count);
  crypto.getRandomValues(rnd);
  for (let k = 0; k < count; k++) {
    let payload = "";
    for (let i = 0; i < 8; i++) payload += ALPHABET[rnd[k * 8 + i] % ALPHABET.length];
    const sig = await sign(payload, env.LICENSE_SECRET);
    keys.push(`FT-${payload.slice(0, 4)}-${payload.slice(4)}-${sig}`);
  }
  return json({ keys });
}
