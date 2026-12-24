"use client";

import { useActionState } from "react";
import { AlertCircle, BadgeCheck, CheckCircle2, Clock } from "lucide-react";
import { submitVerificationRequestAction } from "@/lib/actions/reviews";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatShortDate } from "@/lib/utils";
import type { ActionResult, VerificationRequest } from "@/types";

export function VerificationRequestCard({
  isVerified,
  requests,
  demoMode,
}: {
  isVerified: boolean;
  requests: VerificationRequest[];
  demoMode: boolean;
}) {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(
    submitVerificationRequestAction,
    null
  );

  const latestPending = requests.find((r) => r.status === "pending");

  return (
    <section className="veyra-card rounded-2xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <BadgeCheck className="h-5 w-5 text-[#54E5FF]" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold text-[#F5F7FF]">
            Account Verification
          </h2>
        </div>
        {isVerified ? (
          <Badge variant="cyan">Verified by Admin</Badge>
        ) : latestPending ? (
          <Badge variant="amber">
            <Clock className="h-3 w-3" />
            Pending Review
          </Badge>
        ) : (
          <Badge variant="default">Not Verified</Badge>
        )}
      </div>

      <p className="text-sm leading-relaxed text-[#A5AEC5]">
        Verification badges confirm identity and career credentials after manual
        administrator review. Members cannot verify their own accounts.
      </p>

      {isVerified ? (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Your profile carries the administrator-approved VEYRA verified badge.
        </div>
      ) : latestPending ? (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-1 text-xs text-amber-100">
          <p className="font-semibold">
            Request submitted on {formatShortDate(latestPending.created_at)}
          </p>
          <p className="text-amber-200/80">{latestPending.notes}</p>
        </div>
      ) : (
        <form action={action} className="space-y-4">
          {state?.success && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {state.message}
            </div>
          )}
          {state?.error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              {state.error}
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="evidence_url" className="block text-xs font-medium text-[#CBD5E1]">
              Supporting URL (LinkedIn, biography, publication, etc.)
            </label>
            <input
              id="evidence_url"
              name="evidence_url"
              type="url"
              disabled={demoMode}
              placeholder="https://linkedin.com/in/your-profile"
              className="h-10 w-full rounded-xl border border-white/[0.12] bg-[#080B16]/80 px-3.5 text-sm text-[#F5F7FF] placeholder:text-[#77839E] focus:border-[#54E5FF]/60 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="verification_notes" className="block text-xs font-medium text-[#CBD5E1]">
              Credential summary
            </label>
            <textarea
              id="verification_notes"
              name="notes"
              rows={3}
              required
              minLength={10}
              disabled={demoMode}
              placeholder="Briefly describe the roles, organizations, or credentials an administrator can verify..."
              className="w-full rounded-xl border border-white/[0.12] bg-[#080B16]/80 p-3 text-sm text-[#F5F7FF] placeholder:text-[#77839E] focus:border-[#54E5FF]/60 focus:outline-none"
            />
          </div>

          <Button type="submit" variant="outline" size="md" disabled={pending || demoMode}>
            {pending ? "Submitting..." : "Request Admin Verification"}
          </Button>
        </form>
      )}
    </section>
  );
}
