"use client";

import { useActionState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { applyToOpportunityAction } from "@/lib/actions/opportunities";
import { Badge } from "@/components/ui/badge";
import { Button, buttonStyles } from "@/components/ui/button";
import type { ActionResult, ApplicationStatus } from "@/types";

export function OpportunityApplyInline({
  opportunityId,
  isSample,
  demoMode,
  isAuthenticated,
  existingStatus,
  isOpen,
}: {
  opportunityId: string;
  isSample: boolean;
  demoMode: boolean;
  isAuthenticated: boolean;
  existingStatus: ApplicationStatus | null;
  isOpen: boolean;
}) {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(
    applyToOpportunityAction,
    null
  );

  if (demoMode || isSample) {
    return (
      <div className="veyra-card rounded-2xl p-5 space-y-3">
        <h2 className="font-display text-base font-semibold text-[#F5F7FF]">
          Apply to this Opportunity
        </h2>
        <p className="text-xs leading-relaxed text-[#A5AEC5]">
          This is a clearly labeled sample opportunity. Connect Supabase and log in
          to apply to live opportunities.
        </p>
        <Link
          href="/signup"
          className={buttonStyles({ variant: "primary", size: "sm", className: "w-full" })}
        >
          Join VEYRA
        </Link>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="veyra-card rounded-2xl p-5 space-y-3">
        <h2 className="font-display text-base font-semibold text-[#F5F7FF]">
          Apply to this Opportunity
        </h2>
        <p className="text-xs text-[#A5AEC5]">
          Log in to submit your application with a short cover note.
        </p>
        <Link
          href={`/login?next=/opportunities/${opportunityId}`}
          className={buttonStyles({ variant: "primary", size: "sm", className: "w-full" })}
        >
          Log In to Apply
        </Link>
      </div>
    );
  }

  if (existingStatus || state?.success) {
    return (
      <div className="veyra-card rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-base font-semibold text-[#F5F7FF]">
            Application Submitted
          </h2>
          <Badge variant="emerald">{existingStatus ?? "submitted"}</Badge>
        </div>
        <p className="text-xs text-[#A5AEC5]">
          Track updates anytime in your Dashboard.
        </p>
        <Link
          href="/dashboard"
          className={buttonStyles({ variant: "secondary", size: "sm", className: "w-full" })}
        >
          Go to Dashboard
        </Link>
      </div>
    );
  }

  if (!isOpen) {
    return (
      <div className="veyra-card rounded-2xl p-5">
        <p className="text-sm text-[#A5AEC5]">
          This opportunity is currently not accepting new applications.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="veyra-card rounded-2xl p-5 space-y-4">
      <input type="hidden" name="opportunity_id" value={opportunityId} />
      <h2 className="font-display text-base font-semibold text-[#F5F7FF]">
        Apply Now
      </h2>
      {state?.error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200"
        >
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          {state.error}
        </div>
      )}
      {state?.success && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {state.message}
        </div>
      )}
      <div className="space-y-1.5">
        <label htmlFor="detail-cover-note" className="block text-xs font-medium text-[#CBD5E1]">
          Cover note
        </label>
        <textarea
          id="detail-cover-note"
          name="cover_note"
          rows={4}
          required
          minLength={15}
          placeholder="Highlight your relevant experience and availability..."
          className="w-full rounded-xl border border-white/[0.12] bg-[#080B16]/80 p-3 text-sm text-[#F5F7FF] placeholder:text-[#77839E] focus:border-[#54E5FF]/60 focus:outline-none"
        />
      </div>
      <Button type="submit" variant="primary" size="md" disabled={pending} className="w-full">
        {pending ? "Submitting..." : "Submit Application"}
      </Button>
    </form>
  );
}
