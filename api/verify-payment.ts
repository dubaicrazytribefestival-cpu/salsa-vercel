import type { VercelRequest, VercelResponse } from "@vercel/node";
import { Resend } from "resend";
import { COURSE_LABELS, type CourseLevel } from "./_pricing.js";
import { supabaseSelect, supabaseUpdate } from "./_supabase.js";

// Confirms a payment intent's real status server-side. The success_url redirect
// alone isn't proof of payment (the ID could be reused/guessed), so the
// success page calls this to check with Ziina directly before showing "Paid".
// On a first confirmed "paid" result, this also marks the Supabase row paid
// and emails the buyer their confirmation - guarded by ticket_sent_at so a
// page refresh never sends a second email.

async function sendConfirmationEmail(reg: Record<string, any>) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;

  const resend = new Resend(apiKey);
  const label = COURSE_LABELS[reg.course_level as CourseLevel] || "Salsa On1 Crash Course";

  try {
    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || "B-You Method <onboarding@resend.dev>",
      to: reg.email,
      subject: `You're in! ${label} - Booking ${reg.booking_ref}`,
      text: [
        `Hi ${String(reg.full_name).split(" ")[0]},`,
        ``,
        `You're confirmed for the ${label}.`,
        `Booking reference: ${reg.booking_ref}`,
        `Amount paid: AED ${Number(reg.final_amount_aed).toFixed(2)}`,
        ``,
        `Location: The Dome, JLT, Dubai`,
        `Dates: July 11, 18 & 19, 2026`,
        ``,
        `Questions? Message Emi on WhatsApp: https://wa.me/971586425833`,
        ``,
        `See you on the dance floor!`,
        `B-You Method by Saj & Emi`,
      ].join("\n"),
    });
  } catch (err) {
    console.error("Confirmation email failed:", err);
  }

  const notifyEmail = process.env.LEAD_NOTIFY_EMAIL;
  if (notifyEmail) {
    try {
      await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL || "B-You Method <onboarding@resend.dev>",
        to: notifyEmail,
        replyTo: reg.email,
        subject: `Paid: ${reg.full_name} - ${label} (AED ${Number(reg.final_amount_aed).toFixed(2)})`,
        text: [
          `Name: ${reg.full_name}`,
          `WhatsApp: ${reg.whatsapp}`,
          `Email: ${reg.email}`,
          `Years dancing: ${reg.years_dancing}`,
          `First time doing Salsa: ${reg.first_time_salsa ? "Yes" : "No"}`,
          `Course: ${label}`,
          `Coupon: ${reg.coupon_code || "-"}`,
          `Amount paid: AED ${Number(reg.final_amount_aed).toFixed(2)}`,
          `Booking ref: ${reg.booking_ref}`,
        ].join("\n"),
      });
    } catch (err) {
      console.error("Organizer notify email failed:", err);
    }
  }
}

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
    const status = data.status as string;
    const isPaid = status === "completed" || status === "succeeded";

    if (isPaid) {
      const regRes = await supabaseSelect(
        "registrations",
        `ziina_intent_id=eq.${encodeURIComponent(paymentIntentId)}&select=*`
      );
      if (regRes.ok && regRes.data.length > 0) {
        const reg = regRes.data[0];
        if (reg.status !== "paid" || !reg.ticket_sent_at) {
          await supabaseUpdate(
            "registrations",
            `ziina_intent_id=eq.${encodeURIComponent(paymentIntentId)}`,
            { status: "paid", ticket_sent_at: new Date().toISOString() }
          );
          await sendConfirmationEmail(reg);
        }
      }
    }

    return res.status(200).json({ ok: true, status: data.status, amount: data.amount });
  } catch (err) {
    console.error("Payment verification error:", err);
    return res.status(500).json({ ok: false, error: "Verification failed" });
  }
}
