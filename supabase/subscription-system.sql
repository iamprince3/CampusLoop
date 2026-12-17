-- CampusLoop subscriptions. Run once in Supabase SQL Editor before deploying.
create extension if not exists pgcrypto;

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  plan text not null default 'FREE' check (plan in ('FREE', 'PREMIUM_MONTHLY', 'PREMIUM_YEARLY')),
  status text not null default 'FREE' check (status in ('FREE', 'TRIAL_ACTIVE', 'TRIAL_EXPIRED', 'CHECKOUT_PENDING', 'ACTIVE', 'PAYMENT_FAILED', 'CANCELLED', 'EXPIRED')),
  trial_started_at timestamptz,
  trial_ends_at timestamptz,
  current_period_start timestamptz,
  current_period_end timestamptz,
  razorpay_customer_id text,
  razorpay_subscription_id text unique,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.payment_webhook_events (
  razorpay_event_id text primary key,
  event_type text not null,
  received_at timestamptz not null default now()
);

create index if not exists subscriptions_status_end_idx on public.subscriptions (status, current_period_end);

create or replace function public.provision_subscription_trial()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.subscriptions (user_id, plan, status, trial_started_at, trial_ends_at)
  values (new.id, 'FREE', 'TRIAL_ACTIVE', now(), now() + interval '30 days')
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists provision_subscription_trial_on_signup on auth.users;
create trigger provision_subscription_trial_on_signup
  after insert on auth.users for each row execute function public.provision_subscription_trial();

-- Existing students remain free; they do not receive a retroactive trial.
insert into public.subscriptions (user_id)
select id from auth.users
on conflict (user_id) do nothing;

alter table public.subscriptions enable row level security;
alter table public.payment_webhook_events enable row level security;
revoke all on public.subscriptions, public.payment_webhook_events from anon, authenticated;
grant select on public.subscriptions to authenticated;
grant all on public.subscriptions, public.payment_webhook_events to service_role;

drop policy if exists "Students read own subscription" on public.subscriptions;
create policy "Students read own subscription" on public.subscriptions for select to authenticated using (user_id = auth.uid());

drop trigger if exists subscriptions_set_updated_at on public.subscriptions;
create trigger subscriptions_set_updated_at before update on public.subscriptions
for each row execute function public.set_updated_at();
