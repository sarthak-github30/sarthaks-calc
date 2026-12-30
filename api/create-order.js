// POST { expr } -> creates a Razorpay order for this calculation.
// The expression is stored on the order, so a payment only unlocks that one answer.
import { evaluate, MAX_LEN } from "./_lib/evaluate.js";
import { cors, razorpayAuth, PRICE_PAISE } from "./_lib/http.js";

export default async function handler(req, res) {
  if (cors(req, res)) return;
  const expr = String(req.body?.expr ?? "");
  if (!expr || expr.length > MAX_LEN) return res.status(400).json({ error: "Invalid expression" });
  try { evaluate(expr); } catch { return res.status(400).json({ error: "Invalid expression" }); }

  try {
    const auth = razorpayAuth();
    const r = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { Authorization: auth.header, "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: PRICE_PAISE,
        currency: "INR",
        receipt: "calc_" + Date.now(),
        notes: { expr },
      }),
    });
    const order = await r.json();
    if (!r.ok) return res.status(502).json({ error: "Could not create order" });
    res.json({ orderId: order.id, amount: order.amount, currency: order.currency, keyId: auth.id });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
