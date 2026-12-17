"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Subscription } from "@/lib/subscription-types";

export default function SubscriptionBadge() {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  useEffect(() => { void (async () => { const { data } = await supabase.auth.getSession(); if (!data.session) return; const response = await fetch("/api/subscription", { headers: { Authorization: `Bearer ${data.session.access_token}` } }); const body = await response.json(); setSubscription(body.subscription ?? null); })(); }, []);
  if (!subscription) return null;
  if (subscription.status === "ACTIVE") return <Link href="/settings/billing" className="hidden rounded-full border border-blue-500/25 bg-blue-500/10 px-3 py-1 text-xs font-bold text-blue-300 sm:block">Premium</Link>;
  if (subscription.status === "TRIAL_ACTIVE" && subscription.trial_ends_at) { const days = Math.max(0, Math.ceil((new Date(subscription.trial_ends_at).getTime() - Date.now()) / 86400000)); return <Link href="/settings/billing" className="hidden rounded-full border border-violet-500/25 bg-violet-500/10 px-3 py-1 text-xs font-bold text-violet-200 sm:block">Premium Trial · {days}d left</Link>; }
  return <Link href="/pricing" className="hidden rounded-full border border-slate-700 bg-slate-900/70 px-3 py-1 text-xs font-bold text-slate-300 sm:block">Upgrade</Link>;
}
