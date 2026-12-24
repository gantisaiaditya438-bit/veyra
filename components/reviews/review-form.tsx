"use client";

import { useActionState, useState } from "react";
import { AlertCircle, CheckCircle2, Star } from "lucide-react";
import { submitReviewAction } from "@/lib/actions/reviews";
import { Button } from "@/components/ui/button";
import type { ActionResult } from "@/types";

export function ReviewForm({
  bookingId,
  revieweeId,
  revieweeName,
}: {
  bookingId: string;
  revieweeId: string;
  revieweeName: string;
}) {
  const [rating, setRating] = useState(5);
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(
    submitReviewAction,
    null
  );

  if (state?.success) {
    return (
      <div
        role="status"
        className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200"
      >
        <CheckCircle2 className="h-4 w-4 shrink-0" />
        <span>{state.message}</span>
      </div>
    );
  }

  return (
    <form
      action={action}
      className="mt-4 rounded-xl border border-[#54E5FF]/20 bg-[#54E5FF]/[0.04] p-4 space-y-3"
    >
      <input type="hidden" name="booking_id" value={bookingId} />
      <input type="hidden" name="reviewee_id" value={revieweeId} />
      <input type="hidden" name="rating" value={rating} />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-[#F5F7FF]">
          Leave a review for {revieweeName}
        </p>
        <div className="flex items-center gap-1" role="radiogroup" aria-label="Star rating">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              aria-label={`${star} star${star === 1 ? "" : "s"}`}
              className="p-0.5 cursor-pointer"
            >
              <Star
                className={`h-4 w-4 transition-colors ${
                  star <= rating
                    ? "fill-[#54E5FF] text-[#54E5FF]"
                    : "text-[#475569] hover:text-[#94A3B8]"
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      {state?.error && (
        <p role="alert" className="flex items-center gap-1.5 text-xs text-rose-300">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          {state.error}
        </p>
      )}

      <textarea
        name="comment"
        rows={2}
        maxLength={2000}
        placeholder="Share brief feedback on the session (optional)..."
        className="w-full rounded-lg border border-white/[0.12] bg-[#080B16]/80 p-2.5 text-xs text-[#F5F7FF] placeholder:text-[#77839E] focus:border-[#54E5FF]/60 focus:outline-none"
      />

      <div className="flex justify-end">
        <Button type="submit" variant="primary" size="sm" disabled={pending}>
          {pending ? "Submitting..." : "Submit Review"}
        </Button>
      </div>
    </form>
  );
}
