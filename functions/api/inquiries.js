export async function onRequestPost({ request, env }) {
  const json = (body, status = 200) => new Response(JSON.stringify(body), {
    status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });
  if (!env.DB) return json({ error: "The enquiry database is not connected yet. Please contact Shadow Web directly." }, 503);
  let data;
  try { data = await request.json(); } catch { return json({ error: "Please submit a valid enquiry." }, 400); }
  const clean = value => String(value || "").trim();
  const name = clean(data.name), business = clean(data.business), phone = clean(data.phone);
  const email = clean(data.email), service = clean(data.service), details = clean(data.details);
  if (name.length < 2 || name.length > 100 || business.length < 2 || business.length > 140 ||
      phone.length < 7 || phone.length > 35 || !service || service.length > 100 ||
      details.length < 10 || details.length > 3000) {
    return json({ error: "Please check the required fields and try again." }, 400);
  }
  if (email && (email.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    return json({ error: "Please enter a valid email address." }, 400);
  }
  try {
    const result = await env.DB.prepare(
      "INSERT INTO inquiries (name, business, phone, email, service, details, status, created_at) VALUES (?, ?, ?, ?, ?, ?, 'new', datetime('now'))"
    ).bind(name, business, phone, email || null, service, details).run();
    return json({ ok: true, id: result.meta?.last_row_id || null }, 201);
  } catch (error) {
    console.error("Shadow Web enquiry insert failed:", error);
    return json({ error: "We couldn't save your enquiry just now. Please try again later." }, 500);
  }
}
