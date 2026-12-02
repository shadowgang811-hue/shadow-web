export async function onRequestPatch({ request, env, params }) {
  const json = (body, status = 200) => new Response(JSON.stringify(body), {
    status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });
  if (!env.DB) return json({ error: "The enquiry database is not connected." }, 503);

  const id = Number(params.id);
  if (!Number.isSafeInteger(id) || id < 1) return json({ error: "Invalid enquiry ID." }, 400);
  let data;
  try { data = await request.json(); } catch { return json({ error: "Invalid update." }, 400); }

  const allowed = ["new", "contacted", "quoted", "won", "closed"];
  const status = String(data.status || "");
  const notes = data.admin_notes == null ? null : String(data.admin_notes).trim();
  if (!allowed.includes(status)) return json({ error: "Choose a valid enquiry status." }, 400);
  if (notes !== null && notes.length > 5000) return json({ error: "Notes must be 5,000 characters or fewer." }, 400);

  try {
    const result = await env.DB.prepare(
      "UPDATE inquiries SET status = ?, admin_notes = ?, updated_at = datetime('now') WHERE id = ?"
    ).bind(status, notes, id).run();
    if (!result.meta?.changes) return json({ error: "Enquiry not found." }, 404);
    return json({ ok: true });
  } catch (error) {
    console.error("Shadow Web admin enquiry update failed:", error);
    return json({ error: "Unable to save this update right now." }, 500);
  }
}
