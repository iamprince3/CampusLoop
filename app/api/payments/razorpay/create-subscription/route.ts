import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { getSubscription, requireApiUser } from "@/lib/subscription-server";

const PLAN_ENV = { PREMIUM_MONTHLY: "RAZORPAY_MONTHLY_PLAN_ID", PREMIUM_YEARLY: "RAZORPAY_YEARLY_PLAN_ID" } as const;

export async function POST(request: Request) {
  try {
    if (process.env.PAYMENTS_ENABLED !== "true") return NextResponse.json({ error: "Payments are currently unavailable." }, { status: 503 });
    const user = await requireApiUser(request);
    const body = await request.json();
    const plan = body?.plan as keyof typeof PLAN_ENV;
    if (!(plan in PLAN_ENV)) return NextResponse.json({ error: "Invalid plan." }, { status: 400 });
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) return NextResponse.json({ error: "Razorpay is not configured." }, { status: 503 });
    const subscription = await getSubscription(user.id);
    if (subscription?.status === "ACTIVE") return NextResponse.json({ error: "You already have an active subscription." }, { status: 409 });
    const planId = process.env[PLAN_ENV[plan]];
    if (!planId) return NextResponse.json({ error: "The selected billing plan is not configured." }, { status: 503 });
    const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64");
    const response = await fetch("https://api.razorpay.com/v1/subscriptions", {
      method: "POST", headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
      body: JSON.stringify({ plan_id: planId, total_count: 120, customer_notify: 1, notes: { campusloop_user_id: user.id, campusloop_plan: plan } }),
    });
    const razorpaySubscription = await response.json();
    if (!response.ok) return NextResponse.json({ error: "Unable to start checkout." }, { status: 502 });
    await supabaseAdmin.from("subscriptions").upsert({ user_id: user.id, plan, status: "CHECKOUT_PENDING", razorpay_subscription_id: razorpaySubscription.id, cancel_at_period_end: false }, { onConflict: "user_id" });
    return NextResponse.json({ keyId: process.env.RAZORPAY_KEY_ID, subscriptionId: razorpaySubscription.id, plan, amount: plan === "PREMIUM_MONTHLY" ? 40000 : 400000, currency: "INR" });
  } catch (error) {
    const status = error instanceof Error && error.message === "UNAUTHORIZED" ? 401 : 500;
    return NextResponse.json({ error: status === 401 ? "Unauthorized" : "Unable to start checkout." }, { status });
  }
}
