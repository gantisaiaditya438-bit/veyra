-- =============================================================================
-- VEYRA Migration 0002: Messaging, Reviews, Verification & Application Guards
-- Enforces critical business rules directly inside PostgreSQL for API security.
-- =============================================================================

-- 1. Unique unordered 1:1 conversation pair index (prevents duplicate threads)
create unique index if not exists conversations_pair_unique_idx
  on public.conversations (
    least(participant_one, participant_two),
    greatest(participant_one, participant_two)
  );

create index if not exists conversations_one_idx on public.conversations (participant_one);
create index if not exists conversations_two_idx on public.conversations (participant_two);
create index if not exists messages_conv_created_idx on public.messages (conversation_id, created_at asc);
create index if not exists messages_unread_idx on public.messages (conversation_id, read_at) where read_at is null;
create index if not exists reviews_reviewee_idx on public.reviews (reviewee_id, created_at desc);
create index if not exists verification_status_idx on public.verification_requests (status, created_at desc);

-- Updated_at trigger for conversations
drop trigger if exists conversations_updated_at on public.conversations;
create trigger conversations_updated_at
  before update on public.conversations
  for each row execute function public.handle_updated_at();

-- Auto-bump conversation.updated_at whenever a message is inserted
create or replace function public.bump_conversation_updated_at()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.conversations
  set updated_at = timezone('utc', now())
  where id = new.conversation_id;
  return new;
end;
$$;

drop trigger if exists messages_bump_conversation on public.messages;
create trigger messages_bump_conversation
  after insert on public.messages
  for each row execute function public.bump_conversation_updated_at();

-- 2. Application integrity trigger (prevents applicants from approving themselves!)
create or replace function public.enforce_application_integrity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  opp_owner uuid;
begin
  if current_setting('role', true) = 'service_role' or public.is_admin() then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.status := 'submitted';
    return new;
  end if;

  if new.opportunity_id is distinct from old.opportunity_id
     or new.applicant_id is distinct from old.applicant_id then
    raise exception 'Application ownership and target opportunity cannot be changed.';
  end if;

  select owner_id into opp_owner
  from public.opportunities
  where id = old.opportunity_id;

  if new.status is distinct from old.status then
    if auth.uid() = old.applicant_id and auth.uid() <> opp_owner then
      if new.status <> 'withdrawn' then
        raise exception 'Applicants may only withdraw their own applications.';
      end if;
    elsif auth.uid() = opp_owner then
      if new.status not in ('reviewing', 'shortlisted', 'accepted', 'declined') then
        raise exception 'Invalid application status transition by opportunity owner.';
      end if;
    else
      raise exception 'Not authorized to update this application.';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists applications_integrity on public.applications;
create trigger applications_integrity
  before insert or update on public.applications
  for each row execute function public.enforce_application_integrity();

-- 3. Verification approval trigger (syncs profiles.is_verified strictly on admin action)
create or replace function public.handle_verification_decision()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    if current_setting('role', true) <> 'service_role' and not public.is_admin() then
      new.status := 'pending';
      new.reviewed_by := null;
      new.reviewed_at := null;
    end if;
    return new;
  end if;

  if new.status is distinct from old.status then
    if current_setting('role', true) <> 'service_role' and not public.is_admin() then
      raise exception 'Only administrators may approve or reject verification requests.';
    end if;

    new.reviewed_by := coalesce(auth.uid(), new.reviewed_by);
    new.reviewed_at := timezone('utc', now());

    if new.status = 'approved' then
      update public.profiles
      set is_verified = true
      where id = new.profile_id;
    elsif new.status = 'rejected' then
      update public.profiles
      set is_verified = false
      where id = new.profile_id;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists verification_requests_decision on public.verification_requests;
create trigger verification_requests_decision
  before insert or update on public.verification_requests
  for each row execute function public.handle_verification_decision();

-- 4. Conversations & Messages RLS write policies
drop policy if exists "Users can start conversations they participate in" on public.conversations;
create policy "Users can start conversations they participate in"
  on public.conversations for insert
  with check (
    (auth.uid() = participant_one or auth.uid() = participant_two)
    and participant_one <> participant_two
  );

drop policy if exists "Participants can send messages" on public.messages;
create policy "Participants can send messages"
  on public.messages for insert
  with check (
    auth.uid() = sender_id
    and exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (c.participant_one = auth.uid() or c.participant_two = auth.uid())
    )
  );

drop policy if exists "Recipients can mark messages read" on public.messages;
create policy "Recipients can mark messages read"
  on public.messages for update
  using (
    sender_id <> auth.uid()
    and exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (c.participant_one = auth.uid() or c.participant_two = auth.uid())
    )
  )
  with check (
    sender_id <> auth.uid()
  );

-- 5. Reviews RLS insert policy (only booking participants after completion)
drop policy if exists "Participants can submit reviews for completed bookings" on public.reviews;
create policy "Participants can submit reviews for completed bookings"
  on public.reviews for insert
  with check (
    auth.uid() = reviewer_id
    and reviewer_id <> reviewee_id
    and exists (
      select 1 from public.bookings b
      where b.id = booking_id
        and b.status = 'completed'
        and (
          (b.requester_id = auth.uid() and b.professional_id = reviewee_id) or
          (b.professional_id = auth.uid() and b.requester_id = reviewee_id)
        )
    )
  );

-- Prevent duplicate review per (booking_id, reviewer_id) while allowing both parties to review each other
alter table public.reviews drop constraint if exists reviews_booking_id_key;
create unique index if not exists reviews_booking_reviewer_unique_idx
  on public.reviews (booking_id, reviewer_id);

-- 6. Verification requests admin update policy
drop policy if exists "Admins can update verification requests" on public.verification_requests;
create policy "Admins can update verification requests"
  on public.verification_requests for update
  using (public.is_admin())
  with check (public.is_admin());

-- Prevent duplicate pending verification request for the same profile
create unique index if not exists verification_pending_unique_idx
  on public.verification_requests (profile_id)
  where status = 'pending';

-- 7. Enable Supabase Realtime on messages table (idempotent)
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'messages'
    ) then
      alter publication supabase_realtime add table public.messages;
    end if;
  end if;
end;
$$;
