// POST { razorpay_order_id, razorpay_payment_id, razorpay_signature }
// Checks the signature AND asks Razorpay that the order is really paid,
// then computes and returns the answer for the expression saved on the order.
import crypto from "node:crypto";
import { evaluate } from "./_lib/evaluate.js";
import { cors, razorpayAuth, PRICE_PAISE } from "./_lib/http.js";

export default async function handler(req, res) {
  if (cors(req, res)) return;
  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: sig } = req.body || {};
  if (!orderId || !paymentId || !sig) return res.status(400).json({ error: "Missing payment details" });

  try {
    const auth = razorpayAuth();
    const expected = crypto.createHmac("sha256", auth.secret).update(`${orderId}|${paymentId}`).digest("hex");
    const ok = expected.length === sig.length &&
      crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(String(sig)));
    if (!ok) return res.status(400).json({ error: "Payment could not be verified" });

    const r = await fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(orderId)}`, {
      headers: { Authorization: auth.header },
    });
    const order = await r.json();
    if (!r.ok || order.status !== "paid" || order.amount_paid < PRICE_PAISE) {
      return res.status(402).json({ error: "Payment not completed" });
    }
    res.json({ expr: order.notes.expr, answer: evaluate(order.notes.expr) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
