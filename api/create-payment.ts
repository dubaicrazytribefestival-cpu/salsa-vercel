import type { VercelRequest, VercelResponse } from "@vercel/node";
import { randomUUID } from "node:crypto";
import { getPriceAED, COURSE_LABELS, type CourseLevel } from "./_pricing.js";

// Ziina Payment Intent API
// Docs: https://docs.ziina.com/api-reference/payment-intent
// Auth: Bearer token (ZIINA_ACCESS_TOKEN, set in Vercel project env vars)
// Amount unit: fils (1 AED = 100 fils)

type ZiinaPaymentIntentResponse = {
  id: string;
  status: string;
  redirect_url: string;
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const token = process.env.ZIINA_ACCESS_TOKEN;
  if (!token) {
    return res.status(500).json({ ok: false, error: "Payment system not configured (missing ZIINA_ACCESS_TOKEN)" });
  }

  try {
    const { course_level, pricing_tier, full_name } = req.body ?? {};

    const amountAED = getPriceAED(course_level, pricing_tier);
    if (amountAED === null) {
      return res.status(400).json({ ok: false, error: "Invalid course level or pricing tier" });
    }

    const origin = req.headers.origin || `https://${req.headers.host}`;
    const bookingRef = randomUUID().slice(0, 8);
    const successUrl = `${origin}/payment-success?ref=${bookingRef}&pi={PAYMENT_INTENT_ID}`;
    const cancelUrl = `${origin}/?payment=cancelled`;

    // ZIINA_TEST_MODE defaults to "true" so nothing charges real money until
    // explicitly set to "false" in Vercel's env vars.
    const testMode = process.env.ZIINA_TEST_MODE !== "false";

    const ziinaRes = await fetch("https://api-v2.ziina.com/api/payment_intent", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountAED * 100,
        currency_code: "AED",
        message: `${COURSE_LABELS[course_level as CourseLevel]}${full_name ? ` - ${full_name}` : ""} (${bookingRef})`,
        success_url: successUrl,
        cancel_url: cancelUrl,
        failure_url: cancelUrl,
        test: testMode,
      }),
    });

    if (!ziinaRes.ok) {
      const errText = await ziinaRes.text();
      console.error("Ziina payment intent failed:", ziinaRes.status, errText);
      return res.status(502).json({ ok: false, error: "Payment provider error" });
    }

    const data = (await ziinaRes.json()) as ZiinaPaymentIntentResponse;
    return res.status(200).json({
      ok: true,
      redirect_url: data.redirect_url,
      payment_intent_id: data.id,
      booking_ref: bookingRef,
      test_mode: testMode,
    });
  } catch (err) {
    console.error("Payment creation error:", err);
    const message = err instanceof Error ? err.message : "Could not start payment";
    return res.status(500).json({ ok: false, error: message });
  }
}
