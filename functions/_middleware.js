import { hasValidSession } from "./_auth.js";

export async function onRequest({ request, env, next }) {
  const url = new URL(request.url);
  const path = url.pathname;
  const isAdminApi = path === "/api/admin" || path.startsWith("/api/admin/");
  if (!isAdminApi || path === "/api/admin/login" || path === "/api/admin/logout") return next();

  if (!(await hasValidSession(request, env.ADMIN_SESSION_SECRET))) {
    return new Response(JSON.stringify({ error: "Your admin session has expired. Please sign in again." }), {
      status: 401,
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
    });
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) {
      return new Response(JSON.stringify({ error: "Request origin not allowed." }), {
        status: 403,
        headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
      });
    }
  }
  return next();
}
