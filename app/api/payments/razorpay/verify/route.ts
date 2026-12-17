import crypto from "crypto";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { requireApiUser } from "@/lib/subscription-server";

export async function POST(request: Request) {
  try {
    if (process.env.PAYMENTS_ENABLED !== "true") return NextResponse.json({ error: "Payments are currently unavailable." }, { status: 503 });
    const user = await requireApiUser(request);
    const { razorpay_payment_id, razorpay_subscription_id, razorpay_signature } = await request.json();
    if (![razorpay_payment_id, razorpay_subscription_id, razorpay_signature].every((value) => typeof value === "string")) return NextResponse.json({ error: "Invalid payment response." }, { status: 400 });
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) return NextResponse.json({ error: "Razorpay is not configured." }, { status: 503 });
    const expected = crypto.createHmac("sha256", secret).update(`${razorpay_payment_id}|${razorpay_subscription_id}`).digest("hex");
    if (!crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(razorpay_signature))) return NextResponse.json({ error: "Payment verification failed." }, { status: 400 });
    const record = await supabaseAdmin.from("subscriptions").select("plan, razorpay_subscription_id").eq("user_id", user.id).single();
    if (record.error || record.data.razorpay_subscription_id !== razorpay_subscription_id) return NextResponse.json({ error: "Subscription does not belong to this account." }, { status: 403 });
    const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${secret}`).toString("base64");
    const response = await fetch(`https://api.razorpay.com/v1/subscriptions/${razorpay_subscription_id}`, { headers: { Authorization: `Basic ${auth}` } });
    const provider = await response.json();
    if (!response.ok || !["active", "authenticated"].includes(provider.status)) return NextResponse.json({ error: "Payment has not become active yet." }, { status: 409 });
    await supabaseAdmin.from("subscriptions").update({ status: "ACTIVE", current_period_start: provider.current_start ? new Date(provider.current_start * 1000).toISOString() : new Date().toISOString(), current_period_end: provider.current_end ? new Date(provider.current_end * 1000).toISOString() : null, razorpay_customer_id: provider.customer_id ?? null }).eq("user_id", user.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const status = error instanceof Error && error.message === "UNAUTHORIZED" ? 401 : 500;
    return NextResponse.json({ error: status === 401 ? "Unauthorized" : "Unable to verify payment." }, { status });
  }
}
