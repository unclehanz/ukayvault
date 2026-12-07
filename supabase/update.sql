-- Only needed if you ran an older schema.sql. Safe to run more than once.
alter table public.sales
  add column if not exists channel text not null default 'Walk-in'
    check (channel in ('Walk-in', 'Facebook', 'TikTok', 'Shopee')),
  add column if not exists item_type text not null default '',
  add column if not exists brand text not null default '';
