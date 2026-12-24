"use client";

import { useActionState } from "react";
import Link from "next/link";
import { CalendarClock, CheckCircle2, AlertCircle, Lock } from "lucide-react";
import { createBookingRequestAction } from "@/lib/actions/bookings";
import { Button, buttonStyles } from "@/components/ui/button";
import type { ActionResult } from "@/types";

interface BookingRequestFormProps {
  professionalId: string;
  professionalName: string;
  isSample: boolean;
  demoMode: boolean;
  isAuthenticated: boolean;
  isSelf: boolean;
  idempotencyKey: string;
  defaultStart: string;
}

export function BookingRequestForm({
  professionalId,
  professionalName,
  isSample,
  demoMode,
  isAuthenticated,
  isSelf,
  idempotencyKey,
  defaultStart,
}: BookingRequestFormProps) {
  const [state, formAction, pending] = useActionState<
    ActionResult<{ id: string }> | null,
    FormData
  >(createBookingRequestAction, null);

  if (isSelf) {
    return (
      <div className="veyra-card rounded-2xl p-6 space-y-3">
        <h2 className="font-display text-lg font-semibold text-[#F5F7FF]">
          Your Public Profile
        </h2>
        <p className="text-sm text-[#A5AEC5]">
          This is how other members view your expertise and services.
        </p>
        <Link
          href="/settings/profile"
          className={buttonStyles({ variant: "secondary", size: "md", className: "w-full" })}
        >
          Edit Profile
        </Link>
      </div>
    );
  }

  if (demoMode || isSample) {
    return (
      <div className="veyra-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#54E5FF]/25 bg-[#54E5FF]/10 text-[#54E5FF]">
            <CalendarClock className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-base font-semibold text-[#F5F7FF]">
              Request a Session
            </h2>
            <p className="text-xs text-[#A5AEC5]">Preview unavailable for sample data</p>
          </div>
        </div>
        <p className="text-sm leading-relaxed text-[#A5AEC5]">
          <strong className="text-[#F5F7FF]">{professionalName}</strong> is a clearly
          labeled sample showcase profile. Connect Supabase and sign in to send real
          booking requests to registered members.
        </p>
        <Link
          href="/signup"
          className={buttonStyles({ variant: "primary", size: "md", className: "w-full" })}
        >
          Join VEYRA
        </Link>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="veyra-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/12 text-[#C9B4FF]">
            <Lock className="h-4 w-4" aria-hidden="true" />
          </div>
          <h2 className="font-display text-base font-semibold text-[#F5F7FF]">
            Request a Session
          </h2>
        </div>
        <p className="text-sm leading-relaxed text-[#A5AEC5]">
          Log in or create a VEYRA account to propose a date and time with{" "}
          {professionalName}.
        </p>
        <div className="grid gap-2.5">
          <Link
            href={`/login?next=/professionals/${professionalId}`}
            className={buttonStyles({ variant: "primary", size: "md", className: "w-full" })}
          >
            Log In to Book
          </Link>
          <Link
            href="/signup"
            className={buttonStyles({ variant: "secondary", size: "md", className: "w-full" })}
          >
            Create Account
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="veyra-card rounded-2xl p-6 space-y-5">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#54E5FF]/25 bg-[#54E5FF]/10 text-[#54E5FF]">
          <CalendarClock className="h-4 w-4" aria-hidden="true" />
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-[#F5F7FF]">
            Request a Session
          </h2>
          <p className="text-xs text-[#A5AEC5]">Propose a date, time, and topic</p>
        </div>
      </div>

      {state?.success ? (
        <div
          role="status"
          className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 space-y-3"
        >
          <div className="flex items-start gap-2.5 text-sm text-emerald-200">
            <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
            <span>{state.message}</span>
          </div>
          <Link
            href="/bookings"
            className={buttonStyles({ variant: "secondary", size: "sm", className: "w-full" })}
          >
            View My Bookings
          </Link>
        </div>
      ) : (
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="professional_id" value={professionalId} />
          <input type="hidden" name="idempotency_key" value={idempotencyKey} />

          {state?.error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200"
            >
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
              <span>{state.error}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="booking-topic"
              className="block text-xs font-medium text-[#CBD5E1]"
            >
              Session topic
            </label>
            <input
              id="booking-topic"
              name="topic"
              type="text"
              required
              minLength={3}
              maxLength={140}
              placeholder="e.g. Architecture review for Series A launch"
              className="h-10 w-full rounded-xl border border-white/[0.12] bg-[#080B16]/80 px-3.5 text-sm text-[#F5F7FF] placeholder:text-[#77839E] focus:border-[#54E5FF]/60 focus:outline-none"
            />
            {state?.fieldErrors?.topic && (
              <p className="text-xs text-rose-300">{state.fieldErrors.topic[0]}</p>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="booking-start"
                className="block text-xs font-medium text-[#CBD5E1]"
              >
                Proposed date &amp; time
              </label>
              <input
                id="booking-start"
                name="scheduled_start"
                type="datetime-local"
                required
                defaultValue={defaultStart}
                className="h-10 w-full rounded-xl border border-white/[0.12] bg-[#080B16]/80 px-3 text-xs text-[#F5F7FF] focus:border-[#54E5FF]/60 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="booking-duration"
                className="block text-xs font-medium text-[#CBD5E1]"
              >
                Duration
              </label>
              <select
                id="booking-duration"
                name="duration_minutes"
                defaultValue="45"
                className="h-10 w-full rounded-xl border border-white/[0.12] bg-[#080B16] px-3 text-xs text-[#F5F7FF] focus:border-[#54E5FF]/60 focus:outline-none"
              >
                <option value="30">30 minutes</option>
                <option value="45">45 minutes</option>
                <option value="60">60 minutes</option>
                <option value="90">90 minutes</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="booking-message"
              className="block text-xs font-medium text-[#CBD5E1]"
            >
              Context message
            </label>
            <textarea
              id="booking-message"
              name="message"
              rows={4}
              required
              minLength={10}
              maxLength={2000}
              placeholder="Share what you're working on and what you hope to cover..."
              className="w-full rounded-xl border border-white/[0.12] bg-[#080B16]/80 p-3 text-sm text-[#F5F7FF] placeholder:text-[#77839E] focus:border-[#54E5FF]/60 focus:outline-none"
            />
            {state?.fieldErrors?.message && (
              <p className="text-xs text-rose-300">{state.fieldErrors.message[0]}</p>
            )}
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={pending || !idempotencyKey}
            className="w-full"
          >
            {pending ? "Submitting Request..." : "Send Booking Request"}
          </Button>
          <p className="text-[11px] leading-relaxed text-[#77839E]">
            The professional will accept or decline this request. No payment is
            collected.
          </p>
        </form>
      )}
    </div>
  );
}
