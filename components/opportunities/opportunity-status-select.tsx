"use client";

import { useTransition, useState } from "react";
import { updateOpportunityStatusAction } from "@/lib/actions/opportunities";
import type { OpportunityStatus } from "@/types";

export function OpportunityStatusSelect({
  opportunityId,
  initialStatus,
}: {
  opportunityId: string;
  initialStatus: OpportunityStatus;
}) {
  const [status, setStatus] = useState<OpportunityStatus>(initialStatus);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const onChange = (next: OpportunityStatus) => {
    setStatus(next);
    setError(null);
    startTransition(async () => {
      const fd = new FormData();
      fd.set("opportunity_id", opportunityId);
      fd.set("status", next);
      const res = await updateOpportunityStatusAction(null, fd);
      if (!res.success && res.error) {
        setStatus(status);
        setError(res.error);
      }
    });
  };

  return (
    <div className="space-y-1">
      <select
        value={status}
        disabled={pending}
        onChange={(e) => onChange(e.target.value as OpportunityStatus)}
        aria-label="Opportunity status"
        className="h-8 rounded-lg border border-white/[0.14] bg-[#080B16] px-2.5 text-xs font-medium text-[#F5F7FF] focus:border-[#54E5FF]/60 focus:outline-none"
      >
        <option value="open">Open</option>
        <option value="paused">Paused</option>
        <option value="closed">Closed</option>
      </select>
      {error && <p className="text-[11px] text-rose-300">{error}</p>}
    </div>
  );
}
