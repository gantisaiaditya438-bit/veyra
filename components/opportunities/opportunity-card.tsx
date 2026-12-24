import Link from "next/link";
import { ArrowUpRight, Globe2, MapPin, Briefcase } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatShortDate } from "@/lib/utils";
import type { Opportunity } from "@/types";

interface OpportunityCardProps {
  opportunity: Opportunity;
  href?: string;
  actionSlot?: React.ReactNode;
}

const APP_STATUS_BADGE: Record<string, { label: string; variant: "cyan" | "emerald" | "amber" | "rose" | "default" }> = {
  submitted: { label: "Applied", variant: "cyan" },
  reviewing: { label: "Reviewing", variant: "amber" },
  shortlisted: { label: "Shortlisted", variant: "emerald" },
  accepted: { label: "Accepted", variant: "emerald" },
  declined: { label: "Declined", variant: "rose" },
  withdrawn: { label: "Withdrawn", variant: "default" },
};

export function OpportunityCard({
  opportunity,
  href,
  actionSlot,
}: OpportunityCardProps) {
  const statusMeta = opportunity.viewer_application_status
    ? APP_STATUS_BADGE[opportunity.viewer_application_status]
    : null;

  return (
    <article className="veyra-card veyra-card-hover flex h-full flex-col rounded-2xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="cyan">{opportunity.category}</Badge>
          <Badge variant="violet">{opportunity.engagement_type}</Badge>
          {opportunity.is_sample && <Badge variant="sample">Sample</Badge>}
        </div>
        {statusMeta && <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>}
      </div>

      <h3 className="mt-4 font-display text-lg font-semibold leading-snug text-[#F5F7FF]">
        {opportunity.title}
      </h3>

      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#A5AEC5]">
        {opportunity.description}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#A5AEC5]">
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-[#77839E]" aria-hidden="true" />
          {opportunity.location}
        </span>
        {opportunity.is_remote && (
          <span className="inline-flex items-center gap-1.5 text-[#A6F2FF]">
            <Globe2 className="h-3.5 w-3.5 text-[#54E5FF]" aria-hidden="true" />
            Remote friendly
          </span>
        )}
        {opportunity.compensation_range && (
          <span className="inline-flex items-center gap-1.5">
            <Briefcase className="h-3.5 w-3.5 text-[#77839E]" aria-hidden="true" />
            {opportunity.compensation_range}
          </span>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {opportunity.required_skills.slice(0, 4).map((skill) => (
          <Badge key={skill} variant="default">
            {skill}
          </Badge>
        ))}
      </div>

      <div className="mt-auto border-t border-white/[0.08] pt-4 mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 text-xs text-[#77839E]">
          <p className="truncate font-medium text-[#CBD5E1]">
            {opportunity.owner?.full_name ?? "VEYRA Member"}
          </p>
          <p>{formatShortDate(opportunity.created_at)}</p>
        </div>

        {actionSlot ? (
          actionSlot
        ) : href ? (
          <Link
            href={href}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#54E5FF] hover:text-[#9FEFFF] transition-colors"
          >
            View Details
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        ) : null}
      </div>
    </article>
  );
}
