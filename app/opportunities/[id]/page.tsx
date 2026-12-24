import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Briefcase, Globe2, MapPin } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { buttonStyles } from "@/components/ui/button";
import { OpportunityStatusSelect } from "@/components/opportunities/opportunity-status-select";
import { OpportunityApplyInline } from "@/components/opportunities/opportunity-apply-inline";
import { getViewerContext } from "@/lib/data/queries";
import { getOpportunityById } from "@/lib/data/queries-extended";
import { formatShortDate } from "@/lib/utils";

export default async function OpportunityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const viewer = await getViewerContext();
  const { opportunity, isSample } = await getOpportunityById(id, viewer.user?.id);

  if (!opportunity) {
    notFound();
  }

  const isOwner = Boolean(viewer.user && viewer.user.id === opportunity.owner_id);

  return (
    <SiteShell>
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <Link
          href="/opportunities"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#A5AEC5] hover:text-[#F5F7FF] transition-colors mb-8"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Opportunities
        </Link>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-6">
            <article className="veyra-card rounded-3xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="cyan">{opportunity.category}</Badge>
                <Badge variant="violet">{opportunity.engagement_type}</Badge>
                <Badge
                  variant={
                    opportunity.status === "open"
                      ? "emerald"
                      : opportunity.status === "paused"
                      ? "amber"
                      : "default"
                  }
                >
                  {opportunity.status}
                </Badge>
                {(isSample || opportunity.is_sample) && (
                  <Badge variant="sample">Sample Opportunity</Badge>
                )}
              </div>

              <h1 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#F5F7FF] sm:text-3xl">
                {opportunity.title}
              </h1>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#A5AEC5]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#77839E]" />
                  {opportunity.location}
                </span>
                {opportunity.is_remote && (
                  <span className="inline-flex items-center gap-1.5 text-[#A6F2FF]">
                    <Globe2 className="h-3.5 w-3.5 text-[#54E5FF]" />
                    Remote friendly
                  </span>
                )}
                {opportunity.compensation_range && (
                  <span className="inline-flex items-center gap-1.5">
                    <Briefcase className="h-3.5 w-3.5 text-[#77839E]" />
                    {opportunity.compensation_range}
                  </span>
                )}
                <span>Posted {formatShortDate(opportunity.created_at)}</span>
              </div>

              <div className="border-t border-white/[0.08] pt-6">
                <h2 className="font-display text-lg font-semibold text-[#F5F7FF]">
                  Description
                </h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#CBD5E1]">
                  {opportunity.description}
                </p>
              </div>

              <div className="border-t border-white/[0.08] pt-6">
                <h2 className="font-display text-lg font-semibold text-[#F5F7FF]">
                  Required Skills
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {opportunity.required_skills.map((skill) => (
                    <Badge key={skill} variant="default">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            </article>
          </div>

          <aside className="lg:col-span-4 space-y-5">
            {/* Posted by */}
            <div className="veyra-card rounded-2xl p-5 space-y-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#77839E]">
                Posted By
              </p>
              <div className="flex items-center gap-3">
                <Avatar
                  src={opportunity.owner?.avatar_url}
                  name={opportunity.owner?.full_name ?? "VEYRA Member"}
                  size="md"
                />
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-semibold text-[#F5F7FF]">
                    {opportunity.owner?.full_name ?? "VEYRA Member"}
                  </p>
                  <p className="line-clamp-2 text-xs text-[#A5AEC5]">
                    {opportunity.owner?.headline}
                  </p>
                </div>
              </div>
              {opportunity.owner && (
                <Link
                  href={`/professionals/${opportunity.owner.id}`}
                  className={buttonStyles({ variant: "secondary", size: "sm", className: "w-full" })}
                >
                  View Owner Profile
                </Link>
              )}
            </div>

            {/* Apply or Owner Management */}
            {isOwner ? (
              <div className="veyra-card rounded-2xl p-5 space-y-4">
                <h2 className="font-display text-base font-semibold text-[#F5F7FF]">
                  Manage Opportunity
                </h2>
                <p className="text-xs text-[#A5AEC5]">
                  {opportunity.applications_count ?? 0} application
                  {opportunity.applications_count === 1 ? "" : "s"} received.
                </p>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-[#CBD5E1]">Status</span>
                  <OpportunityStatusSelect
                    opportunityId={opportunity.id}
                    initialStatus={opportunity.status}
                  />
                </div>
                <Link
                  href="/bookings"
                  className={buttonStyles({ variant: "outline", size: "sm", className: "w-full" })}
                >
                  Review Applicants
                </Link>
              </div>
            ) : (
              <OpportunityApplyInline
                opportunityId={opportunity.id}
                isSample={isSample || opportunity.is_sample}
                demoMode={viewer.demoMode}
                isAuthenticated={Boolean(viewer.user)}
                existingStatus={opportunity.viewer_application_status ?? null}
                isOpen={opportunity.status === "open"}
              />
            )}
          </aside>
        </div>
      </div>
    </SiteShell>
  );
}
