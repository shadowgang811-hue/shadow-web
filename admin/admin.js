const $ = id => document.getElementById(id);
let enquiries = [];
let activeEnquiry = null;
let searchTimer;

const statusLabel = value => ({new:"New",contacted:"Contacted",quoted:"Quoted",won:"Won",closed:"Closed"}[value] || value);
const safeDate = value => {
  if (!value) return "—";
  const date = new Date(value.includes("T") ? value : value.replace(" ", "T") + "Z");
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString([], {dateStyle:"medium",timeStyle:"short"});
};
const escapeText = value => String(value ?? "");

async function loadEnquiries() {
  $("inquiryRows").innerHTML = '<tr><td colspan="5" class="empty-cell">Loading enquiries…</td></tr>';
  $("mobileRows").replaceChildren();
  const params = new URLSearchParams({status:$("statusFilter").value, q:$("searchInput").value.trim()});
  try {
    const response = await fetch(`/api/admin/inquiries?${params}`, {headers:{Accept:"application/json"},cache:"no-store"});
    if (response.status === 401) { window.location.replace("/admin/login.html"); return; }
    if (response.status === 403) throw new Error("This request is not allowed.");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not load enquiries.");
    enquiries = data.inquiries || [];
    $("totalCount").textContent = data.stats.total ?? 0;
    $("newCount").textContent = data.stats.new ?? 0;
    $("progressCount").textContent = data.stats.in_progress ?? 0;
    $("wonCount").textContent = data.stats.won ?? 0;
    $("newBadge").textContent = data.stats.new ?? 0;
    $("resultCount").textContent = `${enquiries.length} shown · up to 200`;
    renderRows();
  } catch (error) {
    $("inquiryRows").innerHTML = "";
    $("mobileRows").replaceChildren();
    const message = document.createElement("p");
    message.className = "empty-cell";
    message.textContent = error.message;
    $("mobileRows").append(message);
    $("resultCount").textContent = "Unavailable";
    toast(error.message);
  }
}

function renderRows() {
  const body = $("inquiryRows");
  body.replaceChildren();
  if (!enquiries.length) {
    const row = document.createElement("tr"), cell = document.createElement("td");
    cell.colSpan = 5; cell.className = "empty-cell"; cell.textContent = "No enquiries match this view yet.";
    row.append(cell); body.append(row);
  }
  const mobile = $("mobileRows");
  mobile.replaceChildren();
  enquiries.forEach(item => {
    const row = document.createElement("tr");
    const client = document.createElement("td");
    const name = document.createElement("strong"); name.textContent = item.name;
    const business = document.createElement("small"); business.textContent = item.business;
    client.append(name,business);
    const service = document.createElement("td"); service.textContent = item.service;
    const date = document.createElement("td"); date.textContent = safeDate(item.created_at);
    const status = document.createElement("td");
    const pill = document.createElement("span"); pill.className = `status-pill status-${item.status}`; pill.textContent = statusLabel(item.status); status.append(pill);
    const action = document.createElement("td");
    const button = document.createElement("button"); button.className = "open-btn"; button.type = "button"; button.textContent = "View"; button.addEventListener("click",()=>openDetails(item.id)); action.append(button);
    row.append(client,service,date,status,action); body.append(row);

    const card = document.createElement("article"); card.className = "mobile-card";
    const head = document.createElement("div"); head.className = "mobile-card-head";
    const who = document.createElement("div"), whoName = document.createElement("strong"), whoBusiness = document.createElement("small");
    whoName.textContent = item.name; whoBusiness.textContent = item.business; who.append(whoName,whoBusiness);
    const pill2 = document.createElement("span"); pill2.className = `status-pill status-${item.status}`; pill2.textContent = statusLabel(item.status);
    head.append(who,pill2);
    const foot = document.createElement("div"); foot.className = "mobile-card-foot";
    const serviceText = document.createElement("small"); serviceText.textContent = item.service;
    const open = document.createElement("button"); open.className = "open-btn"; open.type = "button"; open.textContent = "View enquiry"; open.addEventListener("click",()=>openDetails(item.id));
    foot.append(serviceText,open); card.append(head,foot); mobile.append(card);
  });
}

function openDetails(id) {
  activeEnquiry = enquiries.find(item => item.id === id);
  if (!activeEnquiry) return;
  const item = activeEnquiry;
  $("detailTitle").textContent = item.name || "Client enquiry";
  $("detailBusiness").textContent = item.business || "";
  $("detailPhone").textContent = item.phone || "Not provided";
  $("detailPhone").href = item.phone ? `tel:${item.phone.replace(/[^+\d]/g,"")}` : "#";
  $("detailEmail").textContent = item.email || "Not provided";
  $("detailEmail").href = item.email ? `mailto:${item.email}` : "#";
  $("detailService").textContent = item.service || "—";
  $("detailDate").textContent = safeDate(item.created_at);
  $("detailDescription").textContent = item.details || "";
  $("adminNotes").value = item.admin_notes || "";
  $("detailStatus").value = item.status;
  $("callClient").href = item.phone ? `tel:${item.phone.replace(/[^+\d]/g,"")}` : "#";
  const digits = (item.phone || "").replace(/\D/g,"");
  $("whatsappClient").href = digits ? `https://wa.me/${digits}` : "#";
  $("modalMessage").textContent = "";
  $("detailModal").hidden = false;
}

async function saveDetails() {
  if (!activeEnquiry) return;
  $("saveChanges").disabled = true;
  $("saveChanges").textContent = "Saving…";
  try {
    const response = await fetch(`/api/admin/inquiries/${activeEnquiry.id}`, {
      method:"PATCH", headers:{"Content-Type":"application/json",Accept:"application/json"},
      body:JSON.stringify({status:$("detailStatus").value,admin_notes:$("adminNotes").value})
    });
    const data = await response.json();
    if (response.status === 401) { window.location.replace("/admin/login.html"); return; }
    if (!response.ok) throw new Error(data.error || "Could not save changes.");
    $("modalMessage").textContent = "Changes saved.";
    $("detailModal").hidden = true;
    await loadEnquiries();
    toast("Enquiry updated.");
  } catch(error) {
    $("modalMessage").textContent = error.message;
  } finally {
    $("saveChanges").disabled = false;
    $("saveChanges").textContent = "Save changes";
  }
}

function toast(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");
  window.clearTimeout(toast.timer);
  toast.timer = window.setTimeout(()=>$("toast").classList.remove("show"),3000);
}

$("refreshBtn").addEventListener("click",loadEnquiries);
$("statusFilter").addEventListener("change",loadEnquiries);
$("searchInput").addEventListener("input",()=>{window.clearTimeout(searchTimer);searchTimer=window.setTimeout(loadEnquiries,250);});
$("closeModal").addEventListener("click",()=>$("detailModal").hidden=true);
$("detailModal").addEventListener("click",event=>{if(event.target === $("detailModal")) $("detailModal").hidden=true;});
$("saveChanges").addEventListener("click",saveDetails);
loadEnquiries();

const logoutButton = $("logoutBtn");
if (logoutButton) logoutButton.addEventListener("click", async () => {
  logoutButton.disabled = true;
  try { await fetch("/api/admin/logout", { method: "POST", cache: "no-store" }); }
  finally { window.location.replace("/admin/login.html"); }
});
