import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { getSubscription, requireApiUser } from "@/lib/subscription-server";

export async function POST(request: Request) {
  try {
    if (process.env.PAYMENTS_ENABLED !== "true") return NextResponse.json({ error: "Payments are currently unavailable." }, { status: 503 });
    const user = await requireApiUser(request);
    const subscription = await getSubscription(user.id);
    if (!subscription?.razorpay_subscription_id || subscription.status !== "ACTIVE") return NextResponse.json({ error: "No active paid subscription to cancel." }, { status: 409 });
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret || !process.env.RAZORPAY_KEY_ID) return NextResponse.json({ error: "Razorpay is not configured." }, { status: 503 });
    const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${secret}`).toString("base64");
    const response = await fetch(`https://api.razorpay.com/v1/subscriptions/${subscription.razorpay_subscription_id}/cancel?cancel_at_cycle_end=1`, { method: "POST", headers: { Authorization: `Basic ${auth}` } });
    if (!response.ok) return NextResponse.json({ error: "Unable to schedule cancellation." }, { status: 502 });
    await supabaseAdmin.from("subscriptions").update({ cancel_at_period_end: true, status: "CANCELLED" }).eq("user_id", user.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const status = error instanceof Error && error.message === "UNAUTHORIZED" ? 401 : 500;
    return NextResponse.json({ error: status === 401 ? "Unauthorized" : "Unable to cancel subscription." }, { status });
  }
}
