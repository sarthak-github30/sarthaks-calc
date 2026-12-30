// Contact form: builds an email with the details and opens the user's email app.
document.getElementById("contact-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const subject = `[Sarthak's Calc] ${f.get("topic")}`;
  const body = [
    `Name: ${f.get("name")}`,
    `Email: ${f.get("email")}`,
    f.get("payment") ? `Payment ID: ${f.get("payment")}` : null,
    "",
    f.get("message"),
  ].filter((l) => l !== null).join("\n");
  location.href = `mailto:Sarthakdongare03@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  toast("Opening your email app…");
});
