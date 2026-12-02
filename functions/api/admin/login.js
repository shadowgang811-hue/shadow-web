import { createSession, passwordMatches } from "../../_auth.js";

export async function onRequestPost({ request, env }) {
  const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), {
    status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers }
  });
  if (!env.ADMIN_PASSWORD || !env.ADMIN_SESSION_SECRET) {
    return json({ error: "Admin login is not configured yet. Add the required Cloudflare secrets." }, 503);
  }
  let body;
  try { body = await request.json(); } catch { return json({ error: "Enter your password." }, 400); }
  const password = String(body.password || "");
  if (password.length > 256 || !(await passwordMatches(password, env.ADMIN_PASSWORD))) {
    return json({ error: "Incorrect password." }, 401);
  }
  const session = await createSession(env.ADMIN_SESSION_SECRET);
  return json({ ok: true }, 200, { "set-cookie": session.cookie });
}
