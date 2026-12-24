import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, Users } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { DiscoverClient } from "@/components/profiles/discover-client";
import { getProfessionals, getSkills } from "@/lib/data/queries";

export const metadata: Metadata = {
  title: "Discover Professionals",
  description:
    "Search and filter seasoned advisors, mentors, consultants, and specialists across VEYRA.",
};

export default async function DiscoverPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const [proResult, skillResult] = await Promise.all([
    getProfessionals(),
    getSkills(),
  ]);

  return (
    <SiteShell>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mb-10 max-w-3xl space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="cyan">Discover Professionals</Badge>
            {proResult.status === "demo" && (
              <Badge variant="sample">Demo sample directory</Badge>
            )}
            {proResult.status === "live" && (
              <Badge variant="emerald">Live network</Badge>
            )}
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-[-0.025em] text-[#F5F7FF] sm:text-5xl">
            Find trusted expertise.
          </h1>
          <p className="text-base leading-relaxed text-[#A5AEC5]">
            Filter by skills, category, location, and remote availability. When you
            apply filters, each result explains why it matches your search.
          </p>
        </div>

        {proResult.status === "error" ? (
          <div
            role="alert"
            className="veyra-card rounded-2xl border border-rose-500/30 bg-rose-500/[0.06] p-8 space-y-3"
          >
            <div className="flex items-center gap-2.5 text-rose-200">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <h2 className="font-display text-lg font-semibold">
                Unable to load professionals right now
              </h2>
            </div>
            <p className="text-sm text-[#CBD5E1]">
              The database request returned an error. Refresh the page in a moment or
              verify your Supabase migrations and RLS policies.
            </p>
          </div>
        ) : proResult.status === "empty" ? (
          <div className="veyra-card rounded-2xl px-6 py-16 text-center space-y-4">
            <Users className="mx-auto h-9 w-9 text-[#54E5FF]/70" />
            <h2 className="font-display text-xl font-semibold text-[#F5F7FF]">
              No member profiles published yet
            </h2>
            <p className="mx-auto max-w-md text-sm text-[#A5AEC5]">
              Your live VEYRA network is connected and ready. Complete your profile or
              invite colleagues to appear in the directory.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/settings/profile"
                className={buttonStyles({ variant: "primary", size: "md" })}
              >
                Complete Your Profile
              </Link>
              <Link
                href="/opportunities"
                className={buttonStyles({ variant: "secondary", size: "md" })}
              >
                Browse Opportunities
              </Link>
            </div>
          </div>
        ) : (
          <DiscoverClient
            profiles={proResult.profiles}
            skills={skillResult.skills}
            initialCategory={params.category ?? ""}
            isSample={proResult.status === "demo"}
          />
        )}
      </div>
    </SiteShell>
  );
}
