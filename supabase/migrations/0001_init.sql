create extension if not exists pgcrypto;

create table public.pools (
  address text primary key,
  name text,
  base_token_address text,
  quote_token_address text,
  dex text,
  pool_created_at timestamptz,
  first_seen_at timestamptz not null default now()
);

create table public.snapshots (
  id uuid primary key default gen_random_uuid(),
  pool_address text not null references public.pools(address) on delete cascade,
  endpoint text not null check (endpoint <> ''),
  fetched_at timestamptz not null,
  raw jsonb not null,
  raw_sha256 text not null check (raw_sha256 ~ '^[0-9a-f]{64}$'),
  liquidity_usd numeric,
  volume_24h_usd numeric,
  price_usd numeric,
  buys_24h integer,
  sells_24h integer,
  unique (pool_address, endpoint, raw_sha256)
);
create index snapshots_pool_fetched_at_idx on public.snapshots (pool_address, fetched_at desc);

create table public.token_snapshots (
  id uuid primary key default gen_random_uuid(),
  token_address text not null,
  endpoint text not null check (endpoint <> ''),
  fetched_at timestamptz not null,
  raw jsonb not null,
  raw_sha256 text not null check (raw_sha256 ~ '^[0-9a-f]{64}$'),
  mint_authority text,
  freeze_authority text,
  gt_score numeric,
  gt_verified boolean,
  holder_count integer,
  unique (token_address, endpoint)
);
create index token_snapshots_token_fetched_at_idx
  on public.token_snapshots (token_address, fetched_at desc);

create table public.scores (
  id uuid primary key default gen_random_uuid(),
  pool_address text not null references public.pools(address) on delete cascade,
  created_at timestamptz not null default now()
);
create table public.markets (
  id uuid primary key default gen_random_uuid(),
  pool_address text not null references public.pools(address) on delete cascade,
  created_at timestamptz not null default now()
);
create table public.receipts (
  id uuid primary key default gen_random_uuid(),
  pool_address text not null references public.pools(address) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.pools enable row level security;
alter table public.snapshots enable row level security;
alter table public.token_snapshots enable row level security;
alter table public.scores enable row level security;
alter table public.markets enable row level security;
alter table public.receipts enable row level security;
