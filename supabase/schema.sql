-- Run this once in the Supabase dashboard: SQL Editor > New query > paste > Run.

create table public.sales (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  category text not null,
  item_type text not null default '',
  brand text not null default '',
  price numeric(10, 2) not null check (price > 0),
  qty integer not null default 1 check (qty > 0),
  payment text not null default 'cash' check (payment in ('cash', 'gcash')),
  channel text not null default 'Walk-in' check (channel in ('Walk-in', 'Facebook', 'TikTok', 'Shopee')),
  note text not null default '',
  sold_at timestamptz not null default now()
);

create table public.costs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('bale', 'expense')),
  label text not null,
  amount numeric(10, 2) not null check (amount > 0),
  spent_at timestamptz not null default now()
);

create index sales_user_date on public.sales (user_id, sold_at desc);
create index costs_user_date on public.costs (user_id, spent_at desc);

-- Row level security: each account sees and changes only its own rows.
alter table public.sales enable row level security;
alter table public.costs enable row level security;

create policy "own sales" on public.sales for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "own costs" on public.costs for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.sales, public.costs to authenticated;
