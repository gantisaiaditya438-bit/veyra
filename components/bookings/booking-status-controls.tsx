"use client";

import { useActionState, useState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { updateBookingStatusAction } from "@/lib/actions/bookings";
import { Button } from "@/components/ui/button";
import type { ActionResult, BookingStatus } from "@/types";

interface BookingStatusControlsProps {
  bookingId: string;
  currentStatus: BookingStatus;
  role: "professional" | "requester";
}

export function BookingStatusControls({
  bookingId,
  currentStatus,
  role,
}: BookingStatusControlsProps) {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(
    updateBookingStatusAction,
    null
  );
  const [note, setNote] = useState("");

  const canAcceptOrDecline = role === "professional" && currentStatus === "pending";
  const canComplete = role === "professional" && currentStatus === "accepted";
  const canCancel = currentStatus === "pending" || currentStatus === "accepted";

  if (!canAcceptOrDecline && !canComplete && !canCancel) {
    return null;
  }

  return (
    <div className="mt-4 border-t border-white/[0.08] pt-4 space-y-3">
      {state?.error && (
        <p role="alert" className="flex items-center gap-1.5 text-xs text-rose-300">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          {state.error}
        </p>
      )}
      {state?.success && state.message && (
        <p role="status" className="flex items-center gap-1.5 text-xs text-emerald-300">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          {state.message}
        </p>
      )}

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Optional note..."
          aria-label="Optional response note"
          className="h-9 flex-1 rounded-lg border border-white/[0.12] bg-[#080B16]/80 px-3 text-xs text-[#F5F7FF] placeholder:text-[#77839E] focus:border-[#54E5FF]/60 focus:outline-none"
        />

        <div className="flex flex-wrap gap-2">
          {canAcceptOrDecline && (
            <>
              <form action={action}>
                <input type="hidden" name="booking_id" value={bookingId} />
                <input type="hidden" name="status" value="accepted" />
                <input type="hidden" name="response_note" value={note} />
                <Button type="submit" variant="primary" size="sm" disabled={pending}>
                  Accept
                </Button>
              </form>
              <form action={action}>
                <input type="hidden" name="booking_id" value={bookingId} />
                <input type="hidden" name="status" value="declined" />
                <input type="hidden" name="response_note" value={note} />
                <Button type="submit" variant="danger" size="sm" disabled={pending}>
                  Decline
                </Button>
              </form>
            </>
          )}

          {canComplete && (
            <form action={action}>
              <input type="hidden" name="booking_id" value={bookingId} />
              <input type="hidden" name="status" value="completed" />
              <input type="hidden" name="response_note" value={note} />
              <Button type="submit" variant="outline" size="sm" disabled={pending}>
                Mark Completed
              </Button>
            </form>
          )}

          {canCancel && (
            <form action={action}>
              <input type="hidden" name="booking_id" value={bookingId} />
              <input type="hidden" name="status" value="cancelled" />
              <input type="hidden" name="response_note" value={note} />
              <Button type="submit" variant="ghost" size="sm" disabled={pending}>
                Cancel
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
