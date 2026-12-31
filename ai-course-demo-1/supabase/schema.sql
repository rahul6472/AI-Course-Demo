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

-- Seed nine fictional FAQ cards across support categories
insert into public.faqs (id, category, question, summary, answer, sort_order)
values
  (
    'order',
    'Orders',
    'Where is my order #SH-1042?',
    'Check estimated delivery and tracking status.',
    'Demo update for order #SH-1042: Your fictional parcel is out for delivery today between 2:00 PM and 5:00 PM with courier SwiftDemo.',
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
    'Demo support hours: Monday to Saturday, 9:00 AM to 6:00 PM IST. Holiday hours on New Year''s Eve run until 4:00 PM IST.',
    3
  ),
  (
    'billing',
    'Billing',
    'How do I download my invoice?',
    'Get a copy of your sample payment receipt.',
    'Demo billing help: Open your fictional Order History tab, select order #SH-1042, and click "Download Invoice (PDF)". No real charges are shown here.',
    4
  ),
  (
    'shipping',
    'Shipping',
    'Do you offer express delivery?',
    'Compare standard and next-day demo shipping.',
    'Demo shipping options: Standard delivery takes 3–5 business days (free over ₹999). Express Next-Day Demo delivery is available for ₹149 in metro cities.',
    5
  ),
  (
    'account',
    'Account',
    'How do I update my email address?',
    'Manage your fictional profile contact info.',
    'Demo account note: In a full app, you would verify your new email in Profile Settings. For this classroom demo, no real accounts or passwords are stored.',
    6
  ),
  (
    'warranty',
    'Warranty',
    'What does the product warranty cover?',
    'Learn about our 1-year sample protection plan.',
    'Demo warranty: Sample electronics include a 12-month limited warranty covering manufacturing defects, excluding accidental drops or water damage.',
    7
  ),
  (
    'gift-cards',
    'Gifts',
    'How do I redeem a gift card?',
    'Apply fictional holiday voucher codes at checkout.',
    'Demo gift card tip: Enter sample code NY2027-DEMO at checkout to simulate a ₹500 holiday credit. Gift card balances are fictional for this demo.',
    8
  ),
  (
    'escalation',
    'Support',
    'Can I talk to a human agent?',
    'See how live handoff works in a real app.',
    'Demo support note: In a production app, clicking "Talk to Agent" creates a support ticket. During this classroom demo, try clicking any FAQ card for instant sample answers!',
    9
  )
on conflict (id) do update set
  category = excluded.category,
  question = excluded.question,
  summary = excluded.summary,
  answer = excluded.answer,
  sort_order = excluded.sort_order;

-- Seed initial fictional conversation only when messages table is empty
insert into public.messages (sender, text)
select sender, text from (
  values
    ('support', 'Hi Rahul! Welcome to Sahaay, your modern customer-support demo. All data shown here is fictional sample data.'),
    ('user', 'Can I check express delivery and holiday hours?'),
    ('support', 'Of course! Try clicking the Shipping or Hours cards above, or ask about "billing", "warranty", "gift card", or "order".'),
    ('support', 'Tip: Click the Rahul button in the top-right corner for a little New Year surprise! 🎉')
) as seed(sender, text)
where not exists (select 1 from public.messages);
