export const SUBSCRIPTION_STATUSES = [
  "FREE",
  "TRIAL_ACTIVE",
  "TRIAL_EXPIRED",
  "CHECKOUT_PENDING",
  "ACTIVE",
  "PAYMENT_FAILED",
  "CANCELLED",
  "EXPIRED",
] as const;

export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];
export type SubscriptionPlan = "FREE" | "PREMIUM_MONTHLY" | "PREMIUM_YEARLY";

export type Subscription = {
  id: string;
  user_id: string;
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  trial_started_at: string | null;
  trial_ends_at: string | null;
  current_period_start: string | null;
  current_period_end: string | null;
  razorpay_customer_id: string | null;
  razorpay_subscription_id: string | null;
  cancel_at_period_end: boolean;
  created_at: string;
  updated_at: string;
};
