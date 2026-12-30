// Payment details form for memberships.
// The site has no server, so submitting opens the user's email app with the details.
const PLANS = {
  Bronze: { icon: "🥉", price: 300, months: 5 },
  Silver: { icon: "🥈", price: 900, months: 7 },
  Gold: { icon: "🥇", price: 1000, months: 14 },
};
const TEAM_EMAIL = "Sarthakdongare03@gmail.com";

const form = document.getElementById("pay-form");
const select = document.getElementById("plan-select");
const summary = document.getElementById("plan-summary");
const errorEl = document.getElementById("form-error");
const rupees = (n) => "₹" + n.toLocaleString("en-IN");

// Pre-select the plan from the link, e.g. payment-details.html?plan=Gold
const fromUrl = new URLSearchParams(location.search).get("plan");
if (PLANS[fromUrl]) select.value = fromUrl;
form.date.value = new Date().toISOString().slice(0, 10);
form.date.max = form.date.value;

function showSummary() {
  const p = PLANS[select.value];
  summary.innerHTML = `<span class="plan-icon">${p.icon}</span>
    <div><strong>${select.value}</strong><br><span>${rupees(p.price)} for ${p.months} months</span></div>`;
}
select.addEventListener("change", showSummary);
showSummary();

form.txn.addEventListener("input", () => (form.txn.value = form.txn.value.replace(/\D/g, "").slice(0, 12)));

function check() {
  const f = form;
  if (!f.name.value.trim()) return "Please enter your name.";
  if (!f.email.checkValidity() || !f.email.value) return "Please enter a valid email.";
  if (f.phone.value.replace(/\D/g, "").length < 10) return "Please enter a valid phone number.";
  if (!/^\d{12}$/.test(f.txn.value)) return "The UPI transaction ID has 12 digits. You'll find it in your UPI app's payment history.";
  if (!f.date.value) return "Please pick the payment date.";
  return "";
}

let mailLink = "";
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const err = check();
  errorEl.textContent = err;
  errorEl.hidden = !err;
  if (err) return;

  const f = new FormData(form);
  const p = PLANS[f.get("plan")];
  const lines = [
    `Plan: ${f.get("plan")} (${rupees(p.price)} for ${p.months} months)`,
    `Name: ${f.get("name")}`,
    `Email: ${f.get("email")}`,
    `Phone: ${f.get("phone")}`,
    `UPI transaction ID: ${f.get("txn")}`,
    `Payment date: ${f.get("date")}`,
    `Paid from: ${f.get("app")}`,
  ];
  if (f.get("note")) lines.push(`Note: ${f.get("note")}`);

  const subject = `Membership payment: ${f.get("plan")} - ${f.get("name")}`;
  mailLink = `mailto:${TEAM_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;

  const receipt = document.getElementById("receipt");
  receipt.innerHTML = "";
  for (const l of lines) {
    const [k, ...v] = l.split(": ");
    const row = document.createElement("div");
    const a = document.createElement("span"); a.textContent = k;
    const b = document.createElement("strong"); b.textContent = v.join(": ");
    row.append(a, b);
    receipt.append(row);
  }

  form.hidden = true;
  document.getElementById("success").hidden = false;
  scrollTo({ top: 0, behavior: "smooth" });
  location.href = mailLink;
});

document.getElementById("resend").addEventListener("click", (e) => {
  e.preventDefault();
  if (mailLink) location.href = mailLink;
});
