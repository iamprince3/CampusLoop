import "server-only";

import { supabaseAdmin } from "./supabase-admin";
import { normalizeSubscription } from "./entitlements";
import type { Subscription } from "./subscription-types";

export async function requireApiUser(request: Request) {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) throw new Error("UNAUTHORIZED");
  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data.user) throw new Error("UNAUTHORIZED");
  return data.user;
}

export async function getSubscription(userId: string) {
  const { data, error } = await supabaseAdmin
    .from("subscriptions")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  const subscription = normalizeSubscription(data as Subscription | null);
  if (subscription && (subscription.status === "TRIAL_EXPIRED" || subscription.status === "EXPIRED") && subscription.status !== data?.status) {
    await supabaseAdmin.from("subscriptions").update({ status: subscription.status, plan: "FREE" }).eq("user_id", userId);
  }
  return subscription;
}

export function apiError(error: unknown) {
  return error instanceof Error && error.message === "UNAUTHORIZED" ? 401 : 500;
}
