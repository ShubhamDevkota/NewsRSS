create table if not exists public.ingest_locks (
  name text primary key,
  owner_id text not null,
  locked_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create index if not exists ingest_locks_expires_at_idx on public.ingest_locks (expires_at);

alter table public.ingest_locks enable row level security;
