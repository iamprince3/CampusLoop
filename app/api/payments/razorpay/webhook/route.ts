import crypto from "crypto";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST(request: Request) {
  if (process.env.PAYMENTS_ENABLED !== "true") return NextResponse.json({ error: "Payments are currently unavailable." }, { status: 503 });
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature");
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret || !signature) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  if (expected.length !== signature.length || !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature))) return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  try {
    const event = JSON.parse(rawBody) as { event: string; payload?: { subscription?: { entity?: Record<string, unknown> } } };
    const eventId = request.headers.get("x-razorpay-event-id") ?? crypto.createHash("sha256").update(rawBody).digest("hex");
    const inserted = await supabaseAdmin.from("payment_webhook_events").insert({ razorpay_event_id: eventId, event_type: event.event });
    if (inserted.error?.code === "23505") return NextResponse.json({ ok: true, duplicate: true });
    if (inserted.error) throw inserted.error;
    const provider = event.payload?.subscription?.entity;
    const providerId = provider?.id;
    if (typeof providerId !== "string") return NextResponse.json({ ok: true });
    const entity = provider as Record<string, unknown>;
    const currentStart = typeof entity.current_start === "number" ? new Date(entity.current_start * 1000).toISOString() : null;
    const currentEnd = typeof entity.current_end === "number" ? new Date(entity.current_end * 1000).toISOString() : null;
    if (["subscription.activated", "subscription.charged", "subscription.authenticated"].includes(event.event)) {
      await supabaseAdmin.from("subscriptions").update({ status: "ACTIVE", current_period_start: currentStart, current_period_end: currentEnd, razorpay_customer_id: typeof entity.customer_id === "string" ? entity.customer_id : null, cancel_at_period_end: false }).eq("razorpay_subscription_id", providerId);
    } else if (["subscription.pending", "payment.failed"].includes(event.event)) {
      await supabaseAdmin.from("subscriptions").update({ status: "PAYMENT_FAILED" }).eq("razorpay_subscription_id", providerId);
    } else if (event.event === "subscription.cancelled") {
      await supabaseAdmin.from("subscriptions").update({ status: "CANCELLED", cancel_at_period_end: true, current_period_end: currentEnd }).eq("razorpay_subscription_id", providerId);
    } else if (["subscription.completed", "subscription.halted", "subscription.expired"].includes(event.event)) {
      await supabaseAdmin.from("subscriptions").update({ status: "EXPIRED", plan: "FREE", current_period_end: currentEnd }).eq("razorpay_subscription_id", providerId);
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Razorpay webhook processing failed", error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
