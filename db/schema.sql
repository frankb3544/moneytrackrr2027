-- Tables for an empty database, matching helpers/schema.tsx.
-- Runs on every Vercel build, so every statement must be safe to repeat
-- and must never drop or change existing data.
do $$ begin create type billing_frequency as enum ('monthly','quarterly','unknown','weekly','yearly'); exception when duplicate_object then null; end $$;
do $$ begin create type subscription_category as enum ('ai_software','finance','other','real_estate_fees','real_estate_software','shopping','software','utilities','vibe_coding','video_editing'); exception when duplicate_object then null; end $$;
do $$ begin create type subscription_plan as enum ('business','lifetime','pro','starter'); exception when duplicate_object then null; end $$;
do $$ begin create type subscription_status as enum ('active','cancelled','paused'); exception when duplicate_object then null; end $$;
do $$ begin create type user_role as enum ('admin','user'); exception when duplicate_object then null; end $$;

create table if not exists users (
  id serial primary key,
  email text not null unique,
  display_name text not null,
  avatar_url text,
  phone_number text,
  role user_role not null default 'user',
  plan subscription_plan not null default 'starter',
  monthly_budget numeric(12,2),
  budget_alert_threshold integer default 80,
  last_budget_alert_sent_at timestamptz,
  email_notifications_enabled boolean default false,
  sms_notifications_enabled boolean default false,
  has_completed_onboarding boolean not null default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create unique index if not exists users_email_lower_idx on users (lower(email));

create table if not exists user_passwords (
  id serial primary key,
  user_id integer not null unique references users (id) on delete cascade,
  password_hash text not null,
  created_at timestamptz default now()
);

create table if not exists sessions (
  id text primary key,
  user_id integer not null references users (id) on delete cascade,
  created_at timestamptz default now(),
  last_accessed timestamptz default now(),
  expires_at timestamptz not null
);
create index if not exists sessions_user_id_idx on sessions (user_id);

create table if not exists login_attempts (
  id serial primary key,
  email text not null,
  success boolean default false,
  attempted_at timestamptz default now()
);
create index if not exists login_attempts_email_idx on login_attempts (email, attempted_at);

create table if not exists password_reset_tokens (
  id serial primary key,
  user_id integer not null references users (id) on delete cascade,
  token text not null unique,
  used boolean not null default false,
  expires_at timestamptz not null,
  created_at timestamptz default now()
);

create table if not exists push_subscriptions (
  id serial primary key,
  user_id integer not null references users (id) on delete cascade,
  endpoint text not null unique,
  subscription jsonb not null,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);
create index if not exists push_subscriptions_user_id_idx on push_subscriptions (user_id);

create table if not exists subscriptions (
  id serial primary key,
  user_id integer not null references users (id) on delete cascade,
  parent_subscription_id integer references subscriptions (id) on delete set null,
  name text not null,
  merchant_key text,
  category subscription_category default 'other',
  billing_frequency billing_frequency default 'unknown',
  avg_monthly_amount numeric(12,2) default 0,
  total_yearly_amount numeric(12,2) default 0,
  status subscription_status not null default 'active',
  notes text,
  domain text,
  icon_url text,
  start_date timestamptz,
  next_expected_charge timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index if not exists subscriptions_user_id_idx on subscriptions (user_id);

create table if not exists subscription_price_history (
  id serial primary key,
  subscription_id integer not null references subscriptions (id) on delete cascade,
  amount numeric(12,2) not null,
  recorded_at timestamptz default now()
);
create index if not exists subscription_price_history_sub_idx on subscription_price_history (subscription_id);
