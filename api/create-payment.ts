import type { VercelRequest, VercelResponse } from "@vercel/node";
import { randomUUID } from "node:crypto";
import { getPriceAED, COURSE_LABELS, CHECKOUT_FEE_RATE, type CourseLevel } from "./_pricing.js";
import { supabaseInsert, supabaseSelect } from "./_supabase.js";

// Registration-before-payment flow: the buyer fills in their details (name,
// WhatsApp, email, dance background) + an optional coupon code. We look up
// the coupon and the base price server-side, compute the final amount
// (base - discount) * (1 + fee), save the registration to Supabase, then
// create a Ziina payment intent for that exact amount.
//
// Ziina docs: https://docs.ziina.com/api-reference/payment-intent
// Amount unit: fils (1 AED = 100 fils)

type ZiinaPaymentIntentResponse = {
  id: string;
  status: string;
  redirect_url: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function text(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const token = process.env.ZIINA_ACCESS_TOKEN;
  if (!token) {
    return res.status(500).json({ ok: false, error: "Payment system not configured (missing ZIINA_ACCESS_TOKEN)" });
  }

  try {
    const body = req.body ?? {};

    const course_level = body.course_level;
    const pricing_tier = body.pricing_tier;
    const fullName = text(body.full_name, 120);
    const whatsapp = text(body.whatsapp, 40);
    const email = text(body.email, 200);
    const yearsDancing = text(body.years_dancing, 40);
    const firstTimeSalsa = body.first_time_salsa === true || body.first_time_salsa === "true";
    const couponCodeRaw = text(body.coupon_code, 30).toUpperCase();

    // Early Bird has closed. Reject it server-side even if a stale page or
    // direct API call still sends it, so nobody can get the old price.
    if (pricing_tier === "early_bird") {
      return res.status(400).json({ ok: false, error: "Early Bird pricing has ended. Please select the Regular price." });
    }

    if (!fullName) return res.status(400).json({ ok: false, error: "Please enter your full name." });
    if (!whatsapp) return res.status(400).json({ ok: false, error: "Please enter your WhatsApp number." });
    if (!EMAIL_RE.test(email)) return res.status(400).json({ ok: false, error: "Please enter a valid email." });
    if (!yearsDancing) return res.status(400).json({ ok: false, error: "Please tell us how many years you've been dancing." });

    const baseAmountAED = getPriceAED(course_level, pricing_tier);
    if (baseAmountAED === null) {
      return res.status(400).json({ ok: false, error: "Invalid course level or pricing tier" });
    }

    // Coupon lookup (case-insensitive, active only). Silently ignored if not
    // found/inactive rather than blocking checkout over a typo'd code.
    let discountPercent = 0;
    let appliedCoupon: string | null = null;
    if (couponCodeRaw) {
      const couponRes = await supabaseSelect(
        "coupons",
        `code=eq.${encodeURIComponent(couponCodeRaw)}&active=eq.true&select=code,discount_percent`
      );
      if (couponRes.ok && couponRes.data.length > 0) {
        discountPercent = Number(couponRes.data[0].discount_percent);
        appliedCoupon = couponRes.data[0].code;
      }
    }

    const discountAmountAED = Math.round(baseAmountAED * (discountPercent / 100) * 100) / 100;
    const afterDiscount = baseAmountAED - discountAmountAED;
    const feeAmountAED = Math.round(afterDiscount * CHECKOUT_FEE_RATE * 100) / 100;
    const finalAmountAED = Math.round((afterDiscount + feeAmountAED) * 100) / 100;
    const finalAmountFils = Math.round(finalAmountAED * 100);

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
        amount: finalAmountFils,
        currency_code: "AED",
        message: `${COURSE_LABELS[course_level as CourseLevel]} - ${fullName} (${bookingRef})`.slice(0, 50),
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

    // Save the registration. If this fails we still return the payment URL:
    // losing the sale is worse than losing the row, but we log it loudly.
    const insertRes = await supabaseInsert("registrations", {
      full_name: fullName,
      whatsapp,
      email,
      years_dancing: yearsDancing,
      first_time_salsa: firstTimeSalsa,
      course_level,
      pricing_tier,
      coupon_code: appliedCoupon,
      base_amount_aed: baseAmountAED,
      discount_amount_aed: discountAmountAED,
      fee_amount_aed: feeAmountAED,
      final_amount_aed: finalAmountAED,
      ziina_intent_id: data.id,
      booking_ref: bookingRef,
      status: "initiated",
    });
    if (!insertRes.ok) {
      console.error("Supabase registration insert failed:", insertRes.error);
    }

    return res.status(200).json({
      ok: true,
      redirect_url: data.redirect_url,
      payment_intent_id: data.id,
      booking_ref: bookingRef,
      final_amount_aed: finalAmountAED,
      discount_applied: appliedCoupon,
      test_mode: testMode,
    });
  } catch (err) {
    console.error("Payment creation error:", err);
    const message = err instanceof Error ? err.message : "Could not start payment";
    return res.status(500).json({ ok: false, error: message });
  }
}
