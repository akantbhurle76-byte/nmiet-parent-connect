-- Run this SQL in your Supabase Dashboard -> SQL Editor -> New Query
-- Safe to re-run: creates table, grants anon permissions, and sets public Q&A RLS policies.

create table if not exists public.nmiet_reviews (
  id text primary key,
  artifact_id text not null,
  parent_id text null,
  author text not null,
  role text not null check (role in ('Verified Student', 'Parent', 'Alumni')),
  meta text default '',
  rating int null check (rating between 1 and 5),
  flair text default 'Honest Review',
  text text not null,
  upvotes int not null default 1,
  created_at timestamptz not null default now()
);

create index if not exists idx_nmiet_reviews_artifact
  on public.nmiet_reviews (artifact_id, created_at desc);

-- Required table privileges for Supabase publishable / anon API key
grant usage on schema public to anon, authenticated;
grant select, insert, update on public.nmiet_reviews to anon, authenticated;

-- Enable Row Level Security with public read/post/vote policies for community Q&A
alter table public.nmiet_reviews enable row level security;

drop policy if exists "Allow public read reviews" on public.nmiet_reviews;
create policy "Allow public read reviews"
  on public.nmiet_reviews for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow public insert reviews" on public.nmiet_reviews;
create policy "Allow public insert reviews"
  on public.nmiet_reviews for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow public upvote updates" on public.nmiet_reviews;
create policy "Allow public upvote updates"
  on public.nmiet_reviews for update
  to anon, authenticated
  using (true)
  with check (true);
