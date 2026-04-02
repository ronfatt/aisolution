create extension if not exists "pgcrypto";

create type public.app_role as enum ('user', 'coach', 'admin');
create type public.chat_status as enum ('active', 'ended', 'crisis_redirected');
create type public.message_role as enum ('user', 'assistant', 'system');
create type public.risk_level as enum ('low', 'moderate', 'high', 'crisis');
create type public.risk_status as enum ('open', 'reviewed', 'escalated');
create type public.booking_status as enum ('pending', 'confirmed', 'completed', 'cancelled');
create type public.plan_status as enum ('suggested', 'active', 'completed', 'skipped');

create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  preferred_name text,
  role public.app_role not null default 'user',
  locale text not null default 'en',
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.user_intakes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  current_challenges text not null,
  goals text not null,
  support_preferences text[] default '{}',
  coping_strategies text[] default '{}',
  stressors text[] default '{}',
  baseline_scale integer not null check (baseline_scale between 0 and 10),
  support_scale integer not null check (support_scale between 0 and 10),
  risk_level public.risk_level not null default 'low',
  summary jsonb default '{}'::jsonb,
  emergency_contact_name text,
  emergency_contact_phone text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.chat_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null default 'Support session',
  status public.chat_status not null default 'active',
  current_scale integer check (current_scale between 0 and 10),
  target_state text,
  risk_level public.risk_level not null default 'low',
  show_crisis_screen boolean not null default false,
  started_at timestamptz not null default timezone('utc', now()),
  ended_at timestamptz,
  last_message_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.chat_sessions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.message_role not null,
  content text not null,
  structured_payload jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.daily_checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  check_in_date date not null default current_date,
  mood_score integer not null check (mood_score between 0 and 10),
  stress_score integer not null check (stress_score between 0 and 10),
  energy_score integer not null check (energy_score between 0 and 10),
  sleep_score integer check (sleep_score between 0 and 10),
  wins text,
  notes text,
  next_step text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, check_in_date)
);

create table if not exists public.weekly_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  week_start date not null,
  week_end date not null,
  summary jsonb not null default '{}'::jsonb,
  wins text[] default '{}',
  triggers text[] default '{}',
  next_steps text[] default '{}',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, week_start, week_end)
);

create table if not exists public.action_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  source_session_id uuid references public.chat_sessions(id) on delete set null,
  title text not null,
  current_scale integer check (current_scale between 0 and 10),
  target_state text,
  status public.plan_status not null default 'suggested',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.coach_bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  coach_id uuid references public.profiles(id) on delete set null,
  preferred_day text not null,
  preferred_time text not null,
  timezone text not null,
  contact_preference text not null,
  context_notes text,
  status public.booking_status not null default 'pending',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.risk_flags (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  session_id uuid references public.chat_sessions(id) on delete set null,
  message_id uuid references public.chat_messages(id) on delete set null,
  source text not null,
  reason text not null,
  severity public.risk_level not null default 'moderate',
  show_crisis_screen boolean not null default true,
  triggered_keywords text[] default '{}',
  status public.risk_status not null default 'open',
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_chat_sessions_user_updated_at
  on public.chat_sessions (user_id, updated_at desc);
create index if not exists idx_chat_messages_session_created_at
  on public.chat_messages (session_id, created_at asc);
create index if not exists idx_chat_messages_user_created_at
  on public.chat_messages (user_id, created_at desc);
create index if not exists idx_daily_checkins_user_date
  on public.daily_checkins (user_id, check_in_date desc);
create index if not exists idx_action_plans_user_updated_at
  on public.action_plans (user_id, updated_at desc);
create index if not exists idx_risk_flags_status_created_at
  on public.risk_flags (status, created_at desc);

create trigger profiles_updated_at
before update on public.profiles
for each row
execute function public.handle_updated_at();

create trigger user_intakes_updated_at
before update on public.user_intakes
for each row
execute function public.handle_updated_at();

create trigger chat_sessions_updated_at
before update on public.chat_sessions
for each row
execute function public.handle_updated_at();

create trigger daily_checkins_updated_at
before update on public.daily_checkins
for each row
execute function public.handle_updated_at();

create trigger weekly_reviews_updated_at
before update on public.weekly_reviews
for each row
execute function public.handle_updated_at();

create trigger action_plans_updated_at
before update on public.action_plans
for each row
execute function public.handle_updated_at();

create trigger coach_bookings_updated_at
before update on public.coach_bookings
for each row
execute function public.handle_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, preferred_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'preferred_name', '')
  )
  on conflict (id) do update
    set email = excluded.email,
        preferred_name = nullif(excluded.preferred_name, ''),
        updated_at = timezone('utc', now());

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

alter table public.profiles enable row level security;
alter table public.user_intakes enable row level security;
alter table public.chat_sessions enable row level security;
alter table public.chat_messages enable row level security;
alter table public.daily_checkins enable row level security;
alter table public.weekly_reviews enable row level security;
alter table public.action_plans enable row level security;
alter table public.coach_bookings enable row level security;
alter table public.risk_flags enable row level security;

create policy "profiles_select_own_or_admin"
on public.profiles
for select
using (auth.uid() = id or public.is_admin());

create policy "profiles_insert_own"
on public.profiles
for insert
with check (auth.uid() = id or public.is_admin());

create policy "profiles_update_own_or_admin"
on public.profiles
for update
using (auth.uid() = id or public.is_admin())
with check (auth.uid() = id or public.is_admin());

create policy "user_intakes_select_own_or_admin"
on public.user_intakes
for select
using (auth.uid() = user_id or public.is_admin());

create policy "user_intakes_insert_own_or_admin"
on public.user_intakes
for insert
with check (auth.uid() = user_id or public.is_admin());

create policy "user_intakes_update_own_or_admin"
on public.user_intakes
for update
using (auth.uid() = user_id or public.is_admin())
with check (auth.uid() = user_id or public.is_admin());

create policy "chat_sessions_select_own_or_admin"
on public.chat_sessions
for select
using (auth.uid() = user_id or public.is_admin());

create policy "chat_sessions_insert_own_or_admin"
on public.chat_sessions
for insert
with check (auth.uid() = user_id or public.is_admin());

create policy "chat_sessions_update_own_or_admin"
on public.chat_sessions
for update
using (auth.uid() = user_id or public.is_admin())
with check (auth.uid() = user_id or public.is_admin());

create policy "chat_messages_select_own_or_admin"
on public.chat_messages
for select
using (auth.uid() = user_id or public.is_admin());

create policy "chat_messages_insert_own_or_admin"
on public.chat_messages
for insert
with check (auth.uid() = user_id or public.is_admin());

create policy "chat_messages_update_own_or_admin"
on public.chat_messages
for update
using (auth.uid() = user_id or public.is_admin())
with check (auth.uid() = user_id or public.is_admin());

create policy "daily_checkins_select_own_or_admin"
on public.daily_checkins
for select
using (auth.uid() = user_id or public.is_admin());

create policy "daily_checkins_insert_own_or_admin"
on public.daily_checkins
for insert
with check (auth.uid() = user_id or public.is_admin());

create policy "daily_checkins_update_own_or_admin"
on public.daily_checkins
for update
using (auth.uid() = user_id or public.is_admin())
with check (auth.uid() = user_id or public.is_admin());

create policy "weekly_reviews_select_own_or_admin"
on public.weekly_reviews
for select
using (auth.uid() = user_id or public.is_admin());

create policy "weekly_reviews_insert_own_or_admin"
on public.weekly_reviews
for insert
with check (auth.uid() = user_id or public.is_admin());

create policy "weekly_reviews_update_own_or_admin"
on public.weekly_reviews
for update
using (auth.uid() = user_id or public.is_admin())
with check (auth.uid() = user_id or public.is_admin());

create policy "action_plans_select_own_or_admin"
on public.action_plans
for select
using (auth.uid() = user_id or public.is_admin());

create policy "action_plans_insert_own_or_admin"
on public.action_plans
for insert
with check (auth.uid() = user_id or public.is_admin());

create policy "action_plans_update_own_or_admin"
on public.action_plans
for update
using (auth.uid() = user_id or public.is_admin())
with check (auth.uid() = user_id or public.is_admin());

create policy "coach_bookings_select_relevant_or_admin"
on public.coach_bookings
for select
using (
  auth.uid() = user_id
  or auth.uid() = coach_id
  or public.is_admin()
);

create policy "coach_bookings_insert_own_or_admin"
on public.coach_bookings
for insert
with check (auth.uid() = user_id or public.is_admin());

create policy "coach_bookings_update_relevant_or_admin"
on public.coach_bookings
for update
using (
  auth.uid() = user_id
  or auth.uid() = coach_id
  or public.is_admin()
)
with check (
  auth.uid() = user_id
  or auth.uid() = coach_id
  or public.is_admin()
);

create policy "risk_flags_select_admin_only"
on public.risk_flags
for select
using (public.is_admin());

create policy "risk_flags_update_admin_only"
on public.risk_flags
for update
using (public.is_admin())
with check (public.is_admin());

insert into storage.buckets (id, name, public)
values ('coach-booking-attachments', 'coach-booking-attachments', false)
on conflict (id) do nothing;

create policy "attachments_select_own_or_admin"
on storage.objects
for select
using (
  bucket_id = 'coach-booking-attachments'
  and (
    public.is_admin()
    or (storage.foldername(name))[1] = auth.uid()::text
  )
);

create policy "attachments_insert_own_or_admin"
on storage.objects
for insert
with check (
  bucket_id = 'coach-booking-attachments'
  and (
    public.is_admin()
    or (storage.foldername(name))[1] = auth.uid()::text
  )
);

create policy "attachments_update_own_or_admin"
on storage.objects
for update
using (
  bucket_id = 'coach-booking-attachments'
  and (
    public.is_admin()
    or (storage.foldername(name))[1] = auth.uid()::text
  )
)
with check (
  bucket_id = 'coach-booking-attachments'
  and (
    public.is_admin()
    or (storage.foldername(name))[1] = auth.uid()::text
  )
);
