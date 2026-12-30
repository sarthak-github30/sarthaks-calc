// Sarthak's Calc: free to type, answers behind a ₹100 Razorpay paywall.

const exprEl = document.getElementById("expression");
const resultEl = document.getElementById("result");
const paywall = document.getElementById("paywall");
const pwExpr = document.getElementById("pw-expr");
const payBtn = document.getElementById("pay-btn");
const cancelBtn = document.getElementById("cancel-btn");
const statusEl = document.getElementById("pay-status");

let expr = "";

const PRETTY = { "*": "×", "/": "÷", "-": "−" };
const pretty = (s) => s.replace(/[*/-]/g, (c) => PRETTY[c]);

function render() {
  exprEl.textContent = pretty(expr);
  resultEl.textContent = expr === "" ? "0" : pretty(expr.slice(-14));
}

function input(v) {
  const last = expr.slice(-1);
  if ("+-*/".includes(v) && "+-*/".includes(last) && last !== "") {
    expr = expr.slice(0, -1); // replace operator
  }
  if (v === ".") {
    const lastNum = expr.split(/[+\-*/()]/).pop();
    if (lastNum.includes(".")) return;
  }
  expr += v;
  render();
}

// ---- Payment (Razorpay) ----
// The answer is NOT computed in the browser. The server computes it only
// after it has confirmed the payment with Razorpay.
// On Vercel the API is on the same site. The GitHub Pages copy calls the Vercel API.
const API_BASE = location.hostname.endsWith("github.io") ? "https://sarthaks-calc.vercel.app" : "";

async function api(path, body) {
  const r = await fetch(API_BASE + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || "Server error");
  return data;
}

function setStatus(msg) { statusEl.textContent = msg; statusEl.hidden = !msg; }

function equals() {
  if (!expr) return;
  pwExpr.textContent = pretty(expr) + " = ?";
  setStatus("");
  payBtn.disabled = false;
  payBtn.textContent = "Pay ₹100 to reveal";
  paywall.hidden = false;
  payBtn.focus();
}

payBtn.addEventListener("click", async () => {
  const paidExpr = expr;
  payBtn.disabled = true;
  payBtn.textContent = "Opening payment…";
  setStatus("");
  let order;
  try {
    order = await api("/api/create-order", { expr: paidExpr });
  } catch (e) {
    payBtn.disabled = false;
    payBtn.textContent = "Pay ₹100 to reveal";
    setStatus(e.message === "Invalid expression" ? "That expression isn't valid. Fix it first." : "Payment is unavailable right now. Try again later.");
    return;
  }

  const rzp = new Razorpay({
    key: order.keyId,
    order_id: order.orderId,
    amount: order.amount,
    currency: order.currency,
    name: "Sarthak's Calc",
    description: "Unlock: " + pretty(paidExpr),
    theme: { color: "#22c55e" },
    handler: async (resp) => {
      payBtn.textContent = "Verifying payment…";
      try {
        const { answer } = await api("/api/verify-payment", resp);
        paywall.hidden = true;
        exprEl.textContent = pretty(paidExpr) + " =";
        resultEl.textContent = answer.toLocaleString("en-IN", { maximumFractionDigits: 10 });
        expr = String(answer);
      } catch {
        payBtn.disabled = false;
        payBtn.textContent = "Pay ₹100 to reveal";
        setStatus("We couldn't confirm your payment. If money was deducted, it will be refunded by Razorpay.");
      }
    },
    modal: {
      ondismiss: () => {
        payBtn.disabled = false;
        payBtn.textContent = "Pay ₹100 to reveal";
        setStatus("Payment cancelled. No answer for you. 😉");
      },
    },
  });
  rzp.on("payment.failed", () => setStatus("Payment failed. Please try again."));
  rzp.open();
});

cancelBtn.addEventListener("click", () => {
  paywall.hidden = true;
  resultEl.textContent = "🔒 Locked";
});

document.querySelector(".keys").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const { value, action } = btn.dataset;
  if (value) input(value);
  else if (action === "clear") { expr = ""; render(); }
  else if (action === "back") { expr = expr.slice(0, -1); render(); }
  else if (action === "equals") equals();
});

document.addEventListener("keydown", (e) => {
  if (!paywall.hidden) {
    if (e.key === "Escape") cancelBtn.click();
    return;
  }
  if (/^[0-9.+\-*/()]$/.test(e.key)) input(e.key);
  else if (e.key === "Enter" || e.key === "=") { e.preventDefault(); equals(); }
  else if (e.key === "Backspace") { expr = expr.slice(0, -1); render(); }
  else if (e.key === "Escape") { expr = ""; render(); }
});

render();
