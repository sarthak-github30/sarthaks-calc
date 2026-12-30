// Membership page: "Join" opens the UPI QR for the chosen plan.
const modal = document.getElementById("join-modal");
const ICONS = { Bronze: "🥉", Silver: "🥈", Gold: "🥇" };

document.querySelectorAll(".join-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const { plan, price, months } = btn.dataset;
    const amount = Number(price).toLocaleString("en-IN");
    document.getElementById("join-icon").textContent = ICONS[plan];
    document.getElementById("join-title").textContent = `Join ${plan}`;
    document.getElementById("join-desc").innerHTML = `Pay <strong>₹${amount}</strong> for <strong>${months} months</strong> of unlimited answers.`;
    const subject = `${plan} membership (₹${amount}, ${months} months)`;
    const body = `Hi, I paid ₹${amount} for the ${plan} membership.\n\nUPI transaction ID: \nMy name: `;
    document.getElementById("join-mail").href =
      `mailto:Sarthakdongare03@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    modal.hidden = false;
  });
});

const close = () => (modal.hidden = true);
document.getElementById("join-close").addEventListener("click", close);
modal.addEventListener("click", (e) => { if (e.target === modal) close(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
