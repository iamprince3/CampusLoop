"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, CreditCard, Sparkles } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { Subscription } from "@/lib/subscription-types";

declare global { interface Window { Razorpay?: new (options: Record<string, unknown>) => { open: () => void }; } }

function date(value: string | null) { return value ? new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value)) : "—"; }
function trialDays(value: string | null) { return value ? Math.max(0, Math.ceil((new Date(value).getTime() - Date.now()) / 86400000)) : 0; }

export default function SubscriptionPanel({ billing = false }: { billing?: boolean }) {
  const router = useRouter();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [working, setWorking] = useState(false);
  const [paymentsEnabled, setPaymentsEnabled] = useState(false);
  async function token() { const { data } = await supabase.auth.getSession(); return data.session?.access_token; }
  async function refresh() {
    const accessToken = await token();
    if (!accessToken) { router.replace("/login"); return; }
    const response = await fetch("/api/subscription", { headers: { Authorization: `Bearer ${accessToken}` } });
    const data = await response.json(); setSubscription(data.subscription ?? null); setPaymentsEnabled(data.paymentsEnabled === true); setLoading(false);
  }
  useEffect(() => { void refresh(); }, []);
  async function upgrade(plan: "PREMIUM_MONTHLY" | "PREMIUM_YEARLY") {
    if (!paymentsEnabled) { setMessage("Payments are currently unavailable."); return; }
    const accessToken = await token();
    if (!accessToken) { router.push("/login"); return; }
    setWorking(true); setMessage("");
    const response = await fetch("/api/payments/razorpay/create-subscription", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` }, body: JSON.stringify({ plan }) });
    const data = await response.json();
    if (!response.ok) { setMessage(data.error || "Unable to start checkout."); setWorking(false); return; }
    if (!window.Razorpay) { setMessage("Razorpay Checkout could not load. Please try again."); setWorking(false); return; }
    new window.Razorpay({ key: data.keyId, subscription_id: data.subscriptionId, name: "CampusLoop", description: plan === "PREMIUM_MONTHLY" ? "Premium Monthly · ₹400/month" : "Premium Yearly · ₹4,000/year", handler: async (payment: Record<string, string>) => {
      const verified = await fetch("/api/payments/razorpay/verify", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` }, body: JSON.stringify(payment) });
      const result = await verified.json(); setMessage(verified.ok ? "Payment verified. Your Premium access is active." : result.error || "Payment is awaiting confirmation."); setWorking(false); await refresh();
    }, modal: { ondismiss: () => setWorking(false) }, theme: { color: "#2563eb" } }).open();
  }
  async function cancel() {
    const accessToken = await token(); if (!accessToken) return;
    setWorking(true); const response = await fetch("/api/payments/razorpay/cancel", { method: "POST", headers: { Authorization: `Bearer ${accessToken}` } }); const data = await response.json(); setMessage(response.ok ? "Cancellation is scheduled for the end of your current period." : data.error || "Unable to cancel."); setWorking(false); await refresh();
  }
  useEffect(() => { if (!paymentsEnabled) return; const script = document.createElement("script"); script.src = "https://checkout.razorpay.com/v1/checkout.js"; script.async = true; document.body.appendChild(script); return () => script.remove(); }, [paymentsEnabled]);
  if (loading) return <div className="py-16 text-center text-sm text-slate-400">Loading subscription details…</div>;
  const premium = subscription?.status === "ACTIVE";
  const trial = subscription?.status === "TRIAL_ACTIVE";
  return <div className="space-y-6">
    {billing && <section className="rounded-[28px] border border-slate-800 bg-slate-950/40 p-6 shadow-xl"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-blue-400">Current membership</p><h1 className="mt-2 text-3xl font-bold text-white">{premium ? "Premium" : trial ? "30-day Premium Trial" : "Free"}</h1><p className="mt-2 text-sm text-slate-400">Status: {subscription?.status ?? "FREE"}</p></div><CreditCard className="h-7 w-7 text-blue-400" /></div><div className="mt-6 grid gap-3 text-sm sm:grid-cols-3"><Info label="Trial ends" value={date(subscription?.trial_ends_at ?? null)} /><Info label="Billing cycle" value={subscription?.plan === "PREMIUM_YEARLY" ? "Yearly" : subscription?.plan === "PREMIUM_MONTHLY" ? "Monthly" : "—"} /><Info label="Renewal / access ends" value={date(subscription?.current_period_end ?? subscription?.trial_ends_at ?? null)} /></div>{trial && <p className="mt-5 text-sm text-blue-200">30 days of Premium, free. {trialDays(subscription?.trial_ends_at ?? null)} day{trialDays(subscription?.trial_ends_at ?? null) === 1 ? "" : "s"} left — no credit card required.</p>}{subscription?.cancel_at_period_end && <p className="mt-4 text-sm text-amber-300">Your cancellation is scheduled. Premium remains available until the current period ends.</p>}</section>}
    {message && <p className="rounded-2xl border border-blue-500/25 bg-blue-500/10 px-4 py-3 text-sm text-blue-100">{message}</p>}
    {!premium && <div className="grid gap-5 lg:grid-cols-2"><Plan title="Premium Monthly" price="₹400" cadence="/month" action={() => upgrade("PREMIUM_MONTHLY")} working={working} paymentsEnabled={paymentsEnabled} /><Plan title="Premium Yearly" price="₹4,000" cadence="/year" detail="₹800/year saved versus monthly" action={() => upgrade("PREMIUM_YEARLY")} working={working} paymentsEnabled={paymentsEnabled} featured /></div>}
    {premium && <button disabled={working || subscription?.cancel_at_period_end} onClick={cancel} className="rounded-xl border border-rose-500/30 px-4 py-2.5 text-sm font-bold text-rose-300 transition hover:bg-rose-500/10 disabled:opacity-50">{subscription?.cancel_at_period_end ? "Cancellation scheduled" : "Cancel at period end"}</button>}
    {!billing && <p className="text-center text-sm text-slate-400">Already have an account? <Link href="/settings/billing" className="font-bold text-blue-400 hover:text-blue-300">Manage billing</Link></p>}
  </div>;
}
function Info({ label, value }: { label: string; value: string }) { return <div className="rounded-2xl border border-slate-800/70 bg-slate-900/30 p-4"><p className="text-xs text-slate-500">{label}</p><p className="mt-1 font-semibold text-slate-200">{value}</p></div>; }
function Plan({ title, price, cadence, detail, action, working, paymentsEnabled, featured }: { title: string; price: string; cadence: string; detail?: string; action: () => void; working: boolean; paymentsEnabled: boolean; featured?: boolean }) { return <article className={`rounded-[28px] border p-6 shadow-xl ${featured ? "border-blue-500/40 bg-blue-500/10" : "border-slate-800 bg-slate-950/40"}`}><div className="flex items-start justify-between"><div><h2 className="text-xl font-bold text-white">{title}</h2><p className="mt-3 text-3xl font-bold text-white">{price}<span className="text-sm font-medium text-slate-400">{cadence}</span></p></div>{featured && <Sparkles className="h-5 w-5 text-blue-300" />}</div><p className="mt-3 min-h-5 text-sm text-blue-200">{detail ?? "Premium access with flexible monthly billing."}</p><ul className="mt-5 space-y-2 text-sm text-slate-300"><li className="flex gap-2"><Check className="h-4 w-4 text-blue-400" />Advanced AI and project guidance</li><li className="flex gap-2"><Check className="h-4 w-4 text-blue-400" />AI image generation</li><li className="flex gap-2"><Check className="h-4 w-4 text-blue-400" />Advanced opportunity intelligence</li></ul>{paymentsEnabled ? <button onClick={action} disabled={working} className="mt-6 w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-500 disabled:opacity-50">{working ? "Opening checkout…" : `Choose ${title}`}</button> : <p className="mt-6 rounded-xl border border-slate-700 bg-slate-900/50 px-4 py-3 text-center text-sm font-semibold text-slate-300">Payments are currently unavailable.</p>}</article>; }
