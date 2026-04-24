create extension if not exists pgcrypto;

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  nickname text,
  avatar_url text,
  tier text not null default 'free' check (tier in ('free', 'pro', 'premium')),
  tier_expires_at timestamptz,
  zodiac text,
  birth_date date,
  locale text not null default 'zh-CN',
  disclaimer_accepted_at timestamptz,
  created_at timestamptz not null default now(),
  last_active_at timestamptz
);

create table if not exists public.readings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  question text,
  direction text not null check (direction in ('love', 'career', 'growth', 'general')),
  spread_type text not null check (spread_type in ('single', 'three', 'five', 'celtic', 'love')),
  cards jsonb not null,
  result_free text,
  result_full text,
  key_quote text,
  mood_before smallint check (mood_before between 1 and 5),
  mood_after smallint check (mood_after between 1 and 5),
  is_public boolean not null default false,
  share_token text unique,
  created_at timestamptz not null default now()
);

create index if not exists idx_readings_user_id on public.readings(user_id);
create index if not exists idx_readings_created on public.readings(created_at desc);
create index if not exists idx_readings_cards_gin on public.readings using gin(cards);
create index if not exists idx_readings_share on public.readings(share_token) where share_token is not null;

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  stripe_sub_id text unique,
  stripe_customer_id text,
  plan text not null check (plan in ('monthly', 'yearly')),
  status text not null check (status in ('trialing', 'active', 'cancelled', 'past_due')),
  trial_end timestamptz,
  current_period_end timestamptz,
  cancel_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_subscriptions_user on public.subscriptions(user_id);

create table if not exists public.daily_readings (
  id uuid primary key default gen_random_uuid(),
  date date unique not null,
  card_id integer not null,
  theme text,
  content text,
  created_at timestamptz not null default now()
);

create unique index if not exists idx_daily_date on public.daily_readings(date);

alter table public.users enable row level security;
alter table public.readings enable row level security;
alter table public.subscriptions enable row level security;
alter table public.daily_readings enable row level security;

create policy "users_select_own" on public.users
for select using (auth.uid() = id);

create policy "users_insert_own" on public.users
for insert with check (auth.uid() = id);

create policy "users_update_own" on public.users
for update using (auth.uid() = id);

create policy "readings_select_own_or_public" on public.readings
for select using (user_id = auth.uid() or is_public = true);

create policy "readings_insert_own_or_guest" on public.readings
for insert with check (user_id = auth.uid() or user_id is null);

create policy "readings_update_own" on public.readings
for update using (user_id = auth.uid());

create policy "subscriptions_select_own" on public.subscriptions
for select using (user_id = auth.uid());

create policy "daily_readings_select_all" on public.daily_readings
for select using (true);
