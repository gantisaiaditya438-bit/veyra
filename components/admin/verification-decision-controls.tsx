"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { decideVerificationRequestAction } from "@/lib/actions/reviews";
import { Button } from "@/components/ui/button";
import type { ActionResult } from "@/types";

export function VerificationDecisionControls({
  requestId,
  currentStatus,
}: {
  requestId: string;
  currentStatus: "pending" | "approved" | "rejected";
}) {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(
    decideVerificationRequestAction,
    null
  );

  return (
    <div className="mt-4 border-t border-white/[0.08] pt-4 flex flex-wrap items-center justify-between gap-3">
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

      <div className="flex gap-2">
        <form action={action}>
          <input type="hidden" name="request_id" value={requestId} />
          <input type="hidden" name="status" value="approved" />
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={pending || currentStatus === "approved"}
          >
            Approve
          </Button>
        </form>
        <form action={action}>
          <input type="hidden" name="request_id" value={requestId} />
          <input type="hidden" name="status" value="rejected" />
          <Button
            type="submit"
            variant="danger"
            size="sm"
            disabled={pending || currentStatus === "rejected"}
          >
            Reject
          </Button>
        </form>
      </div>
    </div>
  );
}
