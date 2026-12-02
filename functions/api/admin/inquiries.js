export async function onRequestGet({ request, env }) {
  const json = (body, status = 200) => new Response(JSON.stringify(body), {
    status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });
  if (!env.DB) return json({ error: "The enquiry database is not connected." }, 503);

  const url = new URL(request.url);
  const status = url.searchParams.get("status") || "all";
  const query = (url.searchParams.get("q") || "").trim().slice(0, 120);
  const allowed = ["all", "new", "contacted", "quoted", "won", "closed"];
  if (!allowed.includes(status)) return json({ error: "Invalid status filter." }, 400);

  try {
    const where = [];
    const values = [];
    if (status !== "all") { where.push("status = ?"); values.push(status); }
    if (query) {
      where.push("(name LIKE ? OR business LIKE ? OR phone LIKE ? OR email LIKE ? OR service LIKE ?)");
      const term = `%${query}%`;
      values.push(term, term, term, term, term);
    }
    const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
    const [rows, counts] = await Promise.all([
      env.DB.prepare(`SELECT id, name, business, phone, email, service, details, status, admin_notes, created_at, updated_at FROM inquiries ${clause} ORDER BY datetime(created_at) DESC LIMIT 200`).bind(...values).all(),
      env.DB.prepare("SELECT COUNT(*) AS total, SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) AS new, SUM(CASE WHEN status IN ('contacted','quoted') THEN 1 ELSE 0 END) AS in_progress, SUM(CASE WHEN status = 'won' THEN 1 ELSE 0 END) AS won FROM inquiries").first()
    ]);
    return json({ inquiries: rows.results || [], stats: counts || { total: 0, new: 0, in_progress: 0, won: 0 } });
  } catch (error) {
    console.error("Shadow Web admin enquiry read failed:", error);
    return json({ error: "Unable to load enquiries right now." }, 500);
  }
}
