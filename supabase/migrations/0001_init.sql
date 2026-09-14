-- Thinpandam: order tracking + Razorpay schema
-- Run via: supabase db push  (or paste into the Supabase SQL editor)

-- Server-side product price catalogue (used to recompute order amounts)
create table if not exists public.products (
  id text primary key,
  name text not null,
  options jsonb not null
);

insert into public.products (id, name, options) values
  ('ribbon-pakkoda', 'Ribbon Pakkoda', '[{"weight":"200 Gms","price_paise":15000},{"weight":"400 Gms","price_paise":28000}]'),
  ('coconut-milk-murukku', 'Coconut Milk Murukku', '[{"weight":"200 Gms","price_paise":15000},{"weight":"400 Gms","price_paise":28000}]'),
  ('achu-murukku', 'Achu Murukku', '[{"weight":"150 Gms","price_paise":11000},{"weight":"300 Gms","price_paise":21000}]'),
  ('athirasam', 'Athirasam', '[{"weight":"250 Gms","price_paise":20000}]'),
  ('idli-podi', 'Idli Podi (Gunpowder)', '[{"weight":"125 Gms","price_paise":9000}]'),
  ('sillu-karupatti', 'Sillu Karupatti', '[{"weight":"200 Gms","price_paise":13000}]'),
  ('panai-karupatti', 'Panai Karupatti', '[{"weight":"500 Gms","price_paise":30000}]'),
  ('puttu-karupatti', 'Puttu Karupatti', '[{"weight":"200 Gms","price_paise":13000}]')
on conflict (id) do update set options = excluded.options;

-- Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer jsonb not null,
  items jsonb not null,
  subtotal_paise integer not null,
  status text not null default 'created',
  payment_method text not null default 'razorpay',
  razorpay_order_id text,
  razorpay_payment_id text,
  razorpay_signature text,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_order_number_idx on public.orders (order_number);
create index if not exists orders_razorpay_order_idx on public.orders (razorpay_order_id);

-- Status timeline per order (created, paid, confirmed, dispatched, delivered, ...)
create table if not exists public.order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  status text not null,
  created_at timestamptz not null default now()
);

create index if not exists order_events_order_idx on public.order_events (order_id);

-- Idempotency ledger for Razorpay webhook events
create table if not exists public.razorpay_webhook_events (
  event_id text primary key,
  received_at timestamptz not null default now()
);

-- Seller passcode (SHA-256 hex) for the admin dashboard
create table if not exists public.admin_settings (
  id integer primary key default 1 check (id = 1),
  passcode_hash text not null default '',
  updated_at timestamptz not null default now()
);

-- Short-lived admin session tokens (hashed)
create table if not exists public.admin_tokens (
  token_hash text primary key,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

-- Auto-update orders.updated_at
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists orders_update_timestamp on public.orders;
create trigger orders_update_timestamp
  before update on public.orders
  for each row execute function public.touch_updated_at();

-- Deny direct access by default: all reads/writes happen through Edge Functions
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_events enable row level security;
alter table public.razorpay_webhook_events enable row level security;
alter table public.admin_settings enable row level security;
alter table public.admin_tokens enable row level security;