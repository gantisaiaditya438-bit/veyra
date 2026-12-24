import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { OpportunitiesClient } from "@/components/opportunities/opportunities-client";
import { getOpportunities, getViewerContext } from "@/lib/data/queries";

export const metadata: Metadata = {
  title: "Opportunities Marketplace",
  description:
    "Browse mentorship, advisory, fractional, board, and project opportunities on VEYRA.",
};

export default async function OpportunitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const viewer = await getViewerContext();
  const oppResult = await getOpportunities(viewer.user?.id);

  return (
    <SiteShell>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mb-10 max-w-3xl space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="violet">Opportunities Marketplace</Badge>
            {oppResult.status === "demo" && (
              <Badge variant="sample">Demo preview mode</Badge>
            )}
            {oppResult.status === "live" && (
              <Badge variant="emerald">Live marketplace</Badge>
            )}
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-[-0.025em] text-[#F5F7FF] sm:text-5xl">
            Work where your expertise matters.
          </h1>
          <p className="text-base leading-relaxed text-[#A5AEC5]">
            Discover scoped consulting audits, fractional leadership roles, mentorship
            cohorts, and board observer mandates — or post your own brief.
          </p>
        </div>

        <OpportunitiesClient
          opportunities={oppResult.opportunities}
          initialCategory={params.category ?? ""}
          sourceStatus={oppResult.status}
          demoMode={viewer.demoMode}
          isAuthenticated={Boolean(viewer.user)}
          viewerId={viewer.user?.id ?? null}
        />
      </div>
    </SiteShell>
  );
}
