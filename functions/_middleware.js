const ADMIN_EMAIL = "shadowgang811@gmail.com";

function decodePart(value) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - base64.length % 4) % 4);
  return JSON.parse(atob(padded));
}

async function validAccessToken(request, env) {
  const team = String(env.CF_ACCESS_TEAM_DOMAIN || "").replace(/^https?:\/\//, "").replace(/\/$/, "");
  const audiences = String(env.CF_ACCESS_AUD || "").split(",").map(value => value.trim()).filter(Boolean);
  const token = request.headers.get("Cf-Access-Jwt-Assertion");
  if (!team || !audiences.length || !token) return false;

  try {
    const parts = token.split(".");
    if (parts.length !== 3) return false;
    const header = decodePart(parts[0]);
    const claims = decodePart(parts[1]);
    if (header.alg !== "RS256" || !header.kid) return false;

    const issuer = `https://${team}`;
    const now = Math.floor(Date.now() / 1000);
    if (claims.iss !== issuer || !Array.isArray(claims.aud) || !audiences.some(audience => claims.aud.includes(audience))) return false;
    if (!claims.exp || claims.exp <= now || (claims.nbf && claims.nbf > now + 60)) return false;
    if (String(claims.email || "").toLowerCase() !== ADMIN_EMAIL) return false;

    const response = await fetch(`${issuer}/cdn-cgi/access/certs`, { cf: { cacheTtl: 300, cacheEverything: true } });
    if (!response.ok) return false;
    const jwks = await response.json();
    const jwk = (jwks.keys || []).find(key => key.kid === header.kid);
    if (!jwk) return false;

    const publicKey = await crypto.subtle.importKey(
      "jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]
    );
    const signed = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
    const signature = Uint8Array.from(atob(parts[2].replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
    return await crypto.subtle.verify("RSASSA-PKCS1-v1_5", publicKey, signature, signed);
  } catch (error) {
    console.error("Shadow Web Access verification failed:", error);
    return false;
  }
}

export async function onRequest({ request, env, next }) {
  const path = new URL(request.url).pathname;
  if (path === "/admin" || path.startsWith("/admin/") || path === "/api/admin" || path.startsWith("/api/admin/")) {
    if (!(await validAccessToken(request, env))) {
      return new Response("Access denied. Sign in with the authorised Shadow Web administrator email.", {
        status: 401,
        headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" }
      });
    }
  }
  return next();
}
