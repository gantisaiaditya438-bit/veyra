"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { reviewApplicationAction } from "@/lib/actions/opportunities";
import { Button } from "@/components/ui/button";
import type { ActionResult, ApplicationStatus } from "@/types";

export function ApplicationReviewControls({
  applicationId,
  currentStatus,
  mode,
}: {
  applicationId: string;
  currentStatus: ApplicationStatus;
  mode: "owner" | "applicant";
}) {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(
    reviewApplicationAction,
    null
  );

  if (mode === "applicant" && currentStatus === "withdrawn") return null;

  return (
    <div className="mt-3 border-t border-white/[0.08] pt-3 flex flex-wrap items-center justify-between gap-2">
      <div className="text-xs">
        {state?.error && (
          <span className="inline-flex items-center gap-1 text-rose-300">
            <AlertCircle className="h-3.5 w-3.5" />
            {state.error}
          </span>
        )}
        {state?.success && state.message && (
          <span className="inline-flex items-center gap-1 text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {state.message}
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {mode === "owner" ? (
          <>
            {(["shortlisted", "accepted", "declined"] as const).map((status) => (
              <form key={status} action={action}>
                <input type="hidden" name="application_id" value={applicationId} />
                <input type="hidden" name="status" value={status} />
                <Button
                  type="submit"
                  size="sm"
                  disabled={pending || currentStatus === status}
                  variant={
                    status === "accepted"
                      ? "primary"
                      : status === "declined"
                      ? "danger"
                      : "secondary"
                  }
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </Button>
              </form>
            ))}
          </>
        ) : (
          <form action={action}>
            <input type="hidden" name="application_id" value={applicationId} />
            <input type="hidden" name="status" value="withdrawn" />
            <Button type="submit" size="sm" variant="ghost" disabled={pending}>
              Withdraw
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
