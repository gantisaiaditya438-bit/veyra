-- =============================================================================
-- VEYRA Initial Schema Migration
-- Includes core tables, future integration tables, triggers, RLS, and storage
-- =============================================================================

create extension if not exists "pgcrypto";

-- Helper: updated_at trigger
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- Helper: check if current authenticated user is an admin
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
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- =============================================================================
-- 1. PROFILES
-- =============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  avatar_url text,
  headline text not null default '',
  bio text not null default '',
  location text not null default '',
  is_remote_available boolean not null default true,
  years_experience integer not null default 0 check (years_experience >= 0 and years_experience <= 80),
  expertise_categories text[] not null default '{}',
  services_offered text[] not null default '{}',
  availability_status text not null default 'available'
    check (availability_status in ('available', 'limited', 'unavailable')),
  availability_note text,
  linkedin_url text,
  website_url text,
  github_url text,
  role text not null default 'member'
    check (role in ('member', 'admin')),
  is_verified boolean not null default false,
  is_sample boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- Prevent regular members from self-assigning admin role or verified badge
create or replace function public.protect_profile_privileged_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if current_setting('role', true) = 'service_role' or public.is_admin() then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.role := 'member';
    new.is_verified := false;
    return new;
  end if;

  if new.role is distinct from old.role then
    raise exception 'Only administrators may change account role.';
  end if;

  if new.is_verified is distinct from old.is_verified then
    raise exception 'Verification status can only be changed by an administrator.';
  end if;

  return new;
end;
$$;

create trigger profiles_protect_privileged
  before insert or update on public.profiles
  for each row execute function public.protect_profile_privileged_fields();

-- Automatically provision a profile when a user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, headline)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'headline'), ''), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =============================================================================
-- 2. SKILLS & PROFILE_SKILLS
-- =============================================================================
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  category text not null default 'General',
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.profile_skills (
  profile_id uuid not null references public.profiles (id) on delete cascade,
  skill_id uuid not null references public.skills (id) on delete cascade,
  proficiency integer not null default 4 check (proficiency between 1 and 5),
  created_at timestamptz not null default timezone('utc', now()),
  primary key (profile_id, skill_id)
);

-- =============================================================================
-- 3. BOOKINGS
-- =============================================================================
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles (id) on delete cascade,
  professional_id uuid not null references public.profiles (id) on delete cascade,
  scheduled_start timestamptz not null,
  scheduled_end timestamptz not null,
  duration_minutes integer not null check (duration_minutes in (30, 45, 60, 90, 120)),
  topic text not null check (char_length(topic) between 3 and 140),
  message text not null check (char_length(message) between 10 and 2000),
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'declined', 'cancelled', 'completed')),
  response_note text,
  idempotency_key text unique,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint bookings_not_self check (requester_id <> professional_id),
  constraint bookings_valid_window check (scheduled_end > scheduled_start)
);

create index if not exists bookings_requester_idx on public.bookings (requester_id, scheduled_start desc);
create index if not exists bookings_professional_idx on public.bookings (professional_id, scheduled_start desc);
create index if not exists bookings_status_idx on public.bookings (status);

create trigger bookings_updated_at
  before update on public.bookings
  for each row execute function public.handle_updated_at();

-- Guard booking state transitions and prevent overlapping accepted bookings
create or replace function public.enforce_booking_integrity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  conflict_exists boolean;
begin
  if tg_op = 'INSERT' then
    if current_setting('role', true) <> 'service_role' and not public.is_admin() then
      new.status := 'pending';
    end if;
    return new;
  end if;

  if new.requester_id is distinct from old.requester_id
     or new.professional_id is distinct from old.professional_id
     or new.scheduled_start is distinct from old.scheduled_start
     or new.scheduled_end is distinct from old.scheduled_end then
    if current_setting('role', true) <> 'service_role' and not public.is_admin() then
      raise exception 'Booking participants and schedule cannot be altered after submission.';
    end if;
  end if;

  -- Role-based status transitions
  if new.status is distinct from old.status and current_setting('role', true) <> 'service_role' and not public.is_admin() then
    if auth.uid() = old.requester_id and auth.uid() <> old.professional_id then
      if not (old.status in ('pending', 'accepted') and new.status = 'cancelled') then
        raise exception 'Requesters may only cancel pending or accepted bookings.';
      end if;
    elsif auth.uid() = old.professional_id then
      if not (
        (old.status = 'pending' and new.status in ('accepted', 'declined')) or
        (old.status = 'accepted' and new.status in ('completed', 'cancelled'))
      ) then
        raise exception 'Invalid booking status transition.';
      end if;
    else
      raise exception 'Not authorized to update this booking.';
    end if;
  end if;

  -- Prevent conflicting accepted bookings for the same professional
  if new.status = 'accepted' then
    select exists (
      select 1
      from public.bookings b
      where b.professional_id = new.professional_id
        and b.id <> new.id
        and b.status = 'accepted'
        and tstzrange(b.scheduled_start, b.scheduled_end, '[)') &&
            tstzrange(new.scheduled_start, new.scheduled_end, '[)')
    ) into conflict_exists;

    if conflict_exists then
      raise exception 'This professional already has an accepted booking during that time slot.';
    end if;
  end if;

  return new;
end;
$$;

create trigger bookings_integrity
  before insert or update on public.bookings
  for each row execute function public.enforce_booking_integrity();

-- =============================================================================
-- 4. OPPORTUNITIES & APPLICATIONS
-- =============================================================================
create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 4 and 160),
  slug text not null unique,
  description text not null check (char_length(description) between 20 and 5000),
  category text not null,
  required_skills text[] not null default '{}',
  location text not null default 'Remote',
  is_remote boolean not null default true,
  compensation_range text,
  engagement_type text not null default 'Project'
    check (engagement_type in ('Advisory', 'Fractional', 'Project', 'Mentorship', 'Board Role')),
  status text not null default 'open'
    check (status in ('open', 'paused', 'closed')),
  is_sample boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists opportunities_status_idx on public.opportunities (status, created_at desc);
create index if not exists opportunities_owner_idx on public.opportunities (owner_id);

create trigger opportunities_updated_at
  before update on public.opportunities
  for each row execute function public.handle_updated_at();

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid not null references public.opportunities (id) on delete cascade,
  applicant_id uuid not null references public.profiles (id) on delete cascade,
  cover_note text not null check (char_length(cover_note) between 15 and 3000),
  status text not null default 'submitted'
    check (status in ('submitted', 'reviewing', 'shortlisted', 'accepted', 'declined', 'withdrawn')),
  owner_note text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (opportunity_id, applicant_id)
);

create index if not exists applications_opportunity_idx on public.applications (opportunity_id);
create index if not exists applications_applicant_idx on public.applications (applicant_id);

create trigger applications_updated_at
  before update on public.applications
  for each row execute function public.handle_updated_at();

-- =============================================================================
-- 5. FUTURE-READY TABLES (conversations, messages, reviews, verification, payments)
-- =============================================================================
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  participant_one uuid not null references public.profiles (id) on delete cascade,
  participant_two uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint conversations_distinct_participants check (participant_one <> participant_two)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 4000),
  read_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings (id) on delete cascade,
  reviewer_id uuid not null references public.profiles (id) on delete cascade,
  reviewee_id uuid not null references public.profiles (id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text not null default '',
  created_at timestamptz not null default timezone('utc', now()),
  constraint reviews_distinct_users check (reviewer_id <> reviewee_id)
);

create table if not exists public.verification_requests (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  evidence_url text,
  notes text not null default '',
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  reviewed_by uuid references public.profiles (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references public.bookings (id) on delete set null,
  payer_id uuid not null references public.profiles (id) on delete cascade,
  payee_id uuid not null references public.profiles (id) on delete cascade,
  amount_cents integer not null check (amount_cents >= 0),
  currency text not null default 'USD' check (char_length(currency) = 3),
  status text not null default 'pending'
    check (status in ('pending', 'authorized', 'captured', 'refunded', 'failed')),
  provider text not null default 'unconfigured',
  provider_ref text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- =============================================================================
-- 6. ROW LEVEL SECURITY
-- =============================================================================
alter table public.profiles enable row level security;
alter table public.skills enable row level security;
alter table public.profile_skills enable row level security;
alter table public.bookings enable row level security;
alter table public.opportunities enable row level security;
alter table public.applications enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.reviews enable row level security;
alter table public.verification_requests enable row level security;
alter table public.payments enable row level security;

-- Profiles policies
create policy "Public profiles are viewable by everyone"
  on public.profiles for select using (true);

create policy "Users can insert their own profile"
  on public.profiles for insert with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

-- Skills policies
create policy "Skills are viewable by everyone"
  on public.skills for select using (true);

create policy "Authenticated users can add skills"
  on public.skills for insert with check (auth.role() = 'authenticated' and char_length(name) between 2 and 60);

-- Profile skills policies
create policy "Profile skills are viewable by everyone"
  on public.profile_skills for select using (true);

create policy "Users manage their own profile skills"
  on public.profile_skills for all
  using (auth.uid() = profile_id or public.is_admin())
  with check (auth.uid() = profile_id or public.is_admin());

-- Bookings policies
create policy "Participants and admins can view bookings"
  on public.bookings for select
  using (auth.uid() = requester_id or auth.uid() = professional_id or public.is_admin());

create policy "Authenticated users can create booking requests"
  on public.bookings for insert
  with check (auth.uid() = requester_id and requester_id <> professional_id and status = 'pending');

create policy "Participants and admins can update bookings"
  on public.bookings for update
  using (auth.uid() = requester_id or auth.uid() = professional_id or public.is_admin())
  with check (auth.uid() = requester_id or auth.uid() = professional_id or public.is_admin());

-- Opportunities policies
create policy "Open opportunities are publicly viewable"
  on public.opportunities for select
  using (status = 'open' or auth.uid() = owner_id or public.is_admin());

create policy "Users can create opportunities"
  on public.opportunities for insert
  with check (auth.uid() = owner_id);

create policy "Owners and admins can update opportunities"
  on public.opportunities for update
  using (auth.uid() = owner_id or public.is_admin())
  with check (auth.uid() = owner_id or public.is_admin());

create policy "Owners and admins can delete opportunities"
  on public.opportunities for delete
  using (auth.uid() = owner_id or public.is_admin());

-- Applications policies
create policy "Applicants, opportunity owners, and admins can view applications"
  on public.applications for select
  using (
    auth.uid() = applicant_id
    or public.is_admin()
    or exists (
      select 1 from public.opportunities o
      where o.id = opportunity_id and o.owner_id = auth.uid()
    )
  );

create policy "Authenticated users can submit applications"
  on public.applications for insert
  with check (
    auth.uid() = applicant_id
    and status = 'submitted'
    and exists (
      select 1 from public.opportunities o
      where o.id = opportunity_id and o.status = 'open' and o.owner_id <> auth.uid()
    )
  );

create policy "Applicants and opportunity owners can update applications"
  on public.applications for update
  using (
    auth.uid() = applicant_id
    or public.is_admin()
    or exists (
      select 1 from public.opportunities o
      where o.id = opportunity_id and o.owner_id = auth.uid()
    )
  );

-- Future tables restrictive defaults
create policy "Conversation participants view own conversations"
  on public.conversations for select
  using (auth.uid() = participant_one or auth.uid() = participant_two);

create policy "Conversation participants view messages"
  on public.messages for select
  using (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (c.participant_one = auth.uid() or c.participant_two = auth.uid())
    )
  );

create policy "Reviews are publicly readable"
  on public.reviews for select using (true);

create policy "Users view own verification requests"
  on public.verification_requests for select
  using (auth.uid() = profile_id or public.is_admin());

create policy "Users submit own verification requests"
  on public.verification_requests for insert
  with check (auth.uid() = profile_id and status = 'pending');

create policy "Payment participants and admins view payments"
  on public.payments for select
  using (auth.uid() = payer_id or auth.uid() = payee_id or public.is_admin());

-- =============================================================================
-- 7. STORAGE BUCKET (Avatars)
-- =============================================================================
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

create policy "Avatar images are publicly readable"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "Users can upload their own avatar"
  on storage.objects for insert
  with check (
    bucket_id = 'avatars'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can update their own avatar"
  on storage.objects for update
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can delete their own avatar"
  on storage.objects for delete
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
