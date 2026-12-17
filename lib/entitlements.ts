import "server-only";

import type { Subscription } from "./subscription-types";

export function isTrialActive(subscription: Subscription | null, now = new Date()) {
  return Boolean(subscription?.status === "TRIAL_ACTIVE" && subscription.trial_ends_at && new Date(subscription.trial_ends_at) > now);
}

export function isPremium(subscription: Subscription | null, now = new Date()) {
  if (!subscription) return false;
  if (isTrialActive(subscription, now)) return true;
  return subscription.status === "ACTIVE" && Boolean(subscription.current_period_end && new Date(subscription.current_period_end) > now);
}

export function isFree(subscription: Subscription | null, now = new Date()) {
  return !isPremium(subscription, now);
}

export const canUsePremiumAI = isPremium;
export const canUsePremiumImageGeneration = isPremium;
export const canUseAdvancedMatching = isPremium;
export const canUseAdvancedProjectIntelligence = isPremium;

export function normalizeSubscription(subscription: Subscription | null, now = new Date()) {
  if (!subscription) return null;
  if (subscription.status === "TRIAL_ACTIVE" && !isTrialActive(subscription, now)) {
    return { ...subscription, status: "TRIAL_EXPIRED" as const, plan: "FREE" as const };
  }
  if (subscription.status === "ACTIVE" && !isPremium(subscription, now)) {
    return { ...subscription, status: "EXPIRED" as const, plan: "FREE" as const };
  }
  return subscription;
}
