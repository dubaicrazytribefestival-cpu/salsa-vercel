import type { VercelRequest, VercelResponse } from "@vercel/node";

// Confirms a payment intent's real status server-side. The success_url redirect
// alone isn't proof of payment (the ID could be reused/guessed), so the
// success page calls this to check with Ziina directly before showing "Paid".

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const token = process.env.ZIINA_ACCESS_TOKEN;
  if (!token) {
    return res.status(500).json({ ok: false, error: "Payment system not configured" });
  }

  const paymentIntentId = req.query.pi;
  if (!paymentIntentId || typeof paymentIntentId !== "string") {
    return res.status(400).json({ ok: false, error: "Missing payment intent id" });
  }

  try {
    const ziinaRes = await fetch(`https://api-v2.ziina.com/api/payment_intent/${paymentIntentId}`, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!ziinaRes.ok) {
      return res.status(502).json({ ok: false, error: "Could not verify payment" });
    }

    const data = await ziinaRes.json();
    return res.status(200).json({ ok: true, status: data.status, amount: data.amount });
  } catch (err) {
    console.error("Payment verification error:", err);
    return res.status(500).json({ ok: false, error: "Verification failed" });
  }
}
