-- =============================================================================
-- VEYRA Migration 0003: Security & Concurrency Hardening
-- Safe additive migration — does NOT modify 0001 or 0002.
-- =============================================================================

-- 1. Harden booking integrity:
--    - Serialize concurrent accept attempts per professional via advisory lock
--      (prevents race condition under READ COMMITTED transactions)
--    - Prevent post-submission tampering with duration_minutes, topic, or message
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
     or new.scheduled_end is distinct from old.scheduled_end
     or new.duration_minutes is distinct from old.duration_minutes
     or new.topic is distinct from old.topic
     or new.message is distinct from old.message then
    if current_setting('role', true) <> 'service_role' and not public.is_admin() then
      raise exception 'Booking details, participants, and schedule cannot be altered after submission.';
    end if;
  end if;

  -- Role-based status transitions
  if new.status is distinct from old.status
     and current_setting('role', true) <> 'service_role'
     and not public.is_admin() then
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

  -- Atomic overlap check serialized per professional
  if new.status = 'accepted' then
    perform pg_advisory_xact_lock(hashtext(new.professional_id::text));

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

-- 2. Harden messages: recipients may ONLY update read_at (cannot rewrite body/sender/conversation)
create or replace function public.enforce_message_integrity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if current_setting('role', true) = 'service_role' or public.is_admin() then
    return new;
  end if;

  if new.conversation_id is distinct from old.conversation_id
     or new.sender_id is distinct from old.sender_id
     or new.body is distinct from old.body
     or new.created_at is distinct from old.created_at then
    raise exception 'Messages are immutable after sending; only read receipts may be updated.';
  end if;

  return new;
end;
$$;

drop trigger if exists messages_integrity on public.messages;
create trigger messages_integrity
  before update on public.messages
  for each row execute function public.enforce_message_integrity();

-- 3. Harden application integrity: also block self-application inside trigger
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
    select owner_id into opp_owner
    from public.opportunities
    where id = new.opportunity_id;

    if opp_owner = new.applicant_id then
      raise exception 'You cannot apply to your own opportunity.';
    end if;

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
