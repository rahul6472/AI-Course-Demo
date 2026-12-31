-- Sahaay Customer Support Demo schema for Supabase
-- Run this in your Supabase Dashboard -> SQL Editor -> New query.
-- All sample records below are fictional classroom demo data.

create table if not exists public.faqs (
  id text primary key,
  category text not null,
  question text not null,
  summary text not null,
  answer text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id bigint generated always as identity primary key,
  sender text not null check (sender in ('user', 'support')),
  text text not null,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security (RLS) on both tables
alter table public.faqs enable row level security;
alter table public.messages enable row level security;

-- Explicitly grant Data API access (required if automatic grants are disabled)
grant select on public.faqs to anon, authenticated;
grant select, insert on public.messages to anon, authenticated;

-- Public read access to FAQs (demo catalog)
drop policy if exists "Allow public read on faqs" on public.faqs;
create policy "Allow public read on faqs"
  on public.faqs
  for select
  to anon, authenticated
  using (true);

-- Demo chat policies: allow anyone to read and post messages in this classroom demo.
-- Note: For a real production app, add authentication and restrict rows per user.
drop policy if exists "Allow public read on messages" on public.messages;
create policy "Allow public read on messages"
  on public.messages
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow public insert on messages" on public.messages;
create policy "Allow public insert on messages"
  on public.messages
  for insert
  to anon, authenticated
  with check (sender in ('user', 'support') and char_length(text) <= 1000);

-- Seed the three fictional FAQ cards
insert into public.faqs (id, category, question, summary, answer, sort_order)
values
  (
    'order',
    'Orders',
    'Where is my order #SH-1042?',
    'Check estimated delivery and tracking status.',
    'Demo update for order #SH-1042: Your fictional parcel is out for delivery today between 2:00 PM and 5:00 PM.',
    1
  ),
  (
    'returns',
    'Returns',
    'How do I return an item?',
    'See our simple 14-day return window.',
    'Demo return policy: Unused items can be returned within 14 days of delivery using the prepaid label inside your sample confirmation email.',
    2
  ),
  (
    'hours',
    'Hours',
    'When is support available?',
    'View sample customer care hours.',
    'Demo support hours: Monday to Saturday, 9:00 AM to 6:00 PM IST. Messages sent outside these hours receive a reply the next morning.',
    3
  )
on conflict (id) do update set
  category = excluded.category,
  question = excluded.question,
  summary = excluded.summary,
  answer = excluded.answer,
  sort_order = excluded.sort_order;
