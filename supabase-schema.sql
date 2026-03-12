-- =============================================
-- Subshare – Supabase Database Schema
-- Run this ENTIRE script in:
-- Supabase Dashboard → SQL Editor → New Query → Paste → Run
-- =============================================

-- 1. Profiles (extends Supabase auth.users)
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  name text not null default '',
  email text,
  avatar text default '',
  plan text default 'Free',
  wallet_balance numeric default 0,
  watchlist text[] default '{}',
  created_at timestamptz default now()
);
alter table public.profiles enable row level security;
create policy "Users can view own profile"   on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, name, email, avatar)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.email,
    ''
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Listings (marketplace)
create table public.listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid references public.profiles(id) on delete cascade,
  name text not null,
  plan text default '',
  price numeric not null default 0,
  cycle text default '/mo',
  slots text default '',
  billing text default 'Monthly',
  icon text default '',
  color text default 'text-white',
  bg text default 'bg-gray-800',
  verified boolean default false,
  full boolean default false,
  category text default '',
  renewable boolean default true,
  created_at timestamptz default now()
);
alter table public.listings enable row level security;
create policy "Anyone can view listings"       on public.listings for select using (true);
create policy "Sellers can insert listings"    on public.listings for insert with check (auth.uid() = seller_id);
create policy "Sellers can update listings"    on public.listings for update using (auth.uid() = seller_id);
create policy "Sellers can delete listings"    on public.listings for delete using (auth.uid() = seller_id);

-- 3. Subscriptions
create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  name text not null,
  plan text default '',
  price numeric default 0,
  renewal_date text default '',
  icon text default '',
  color text default 'text-white',
  bg text default 'bg-gray-800',
  created_at timestamptz default now()
);
alter table public.subscriptions enable row level security;
create policy "Users view own subscriptions"   on public.subscriptions for select using (auth.uid() = user_id);
create policy "Users insert own subscriptions" on public.subscriptions for insert with check (auth.uid() = user_id);
create policy "Users update own subscriptions" on public.subscriptions for update using (auth.uid() = user_id);
create policy "Users delete own subscriptions" on public.subscriptions for delete using (auth.uid() = user_id);

-- 4. Transactions
create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  name text default '',
  type text default 'Purchase',
  amount numeric default 0,
  status text default 'Completed',
  icon text default '',
  color text default 'text-white',
  bg text default 'bg-gray-800',
  created_at timestamptz default now()
);
alter table public.transactions enable row level security;
create policy "Users view own transactions"   on public.transactions for select using (auth.uid() = user_id);
create policy "Users insert own transactions" on public.transactions for insert with check (auth.uid() = user_id);

-- 5. Notifications
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  text text default '',
  read boolean default false,
  created_at timestamptz default now()
);
alter table public.notifications enable row level security;
create policy "Users view own notifications"   on public.notifications for select using (auth.uid() = user_id);
create policy "Users update own notifications" on public.notifications for update using (auth.uid() = user_id);
create policy "Users insert own notifications" on public.notifications for insert with check (auth.uid() = user_id);
