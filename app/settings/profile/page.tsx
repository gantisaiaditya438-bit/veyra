import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { DashboardSidebar } from "@/components/dashboard/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { ProfileEditorForm } from "@/components/profiles/profile-editor-form";
import { VerificationRequestCard } from "@/components/settings/verification-request-card";
import { getViewerContext } from "@/lib/data/queries";
import { getMyVerificationRequests } from "@/lib/data/queries-extended";
import { SAMPLE_PROFESSIONALS } from "@/lib/demo/data";
import { computeProfileCompletion } from "@/lib/utils";
import type { ProfessionalProfile } from "@/types";

export const metadata: Metadata = {
  title: "Profile Settings",
};

export default async function ProfileSettingsPage() {
  const viewer = await getViewerContext();

  if (!viewer.demoMode && !viewer.user) {
    redirect("/login?next=/settings/profile");
  }

  const profile: ProfessionalProfile = viewer.profile ?? {
    ...SAMPLE_PROFESSIONALS[0],
    id: viewer.user?.id ?? "demo-preview",
    full_name: viewer.user?.email.split("@")[0] ?? "Demo Member",
    headline: "",
    bio: "",
    location: "",
    is_sample: viewer.demoMode,
    is_verified: false,
    skills: [],
    expertise_categories: [],
    services_offered: [],
  };

  const verificationRequests = viewer.user
    ? await getMyVerificationRequests(viewer.user.id)
    : [];
  const completion = computeProfileCompletion(profile);

  return (
    <SiteShell hideFooter>
      <div className="flex min-h-[calc(100vh-4.5rem)] flex-col lg:flex-row">
        <DashboardSidebar
          isAuthenticated={Boolean(viewer.user)}
          isAdmin={viewer.profile?.role === "admin"}
        />

        <div className="flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10 max-w-4xl space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <Badge variant={viewer.demoMode ? "sample" : "cyan"}>
                {viewer.demoMode ? "Demo Mode (Read-only)" : "Profile Editor"}
              </Badge>
              <h1 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#F5F7FF] sm:text-3xl">
                Profile Settings
              </h1>
              <p className="text-sm text-[#A5AEC5]">
                Keep your expertise, skills, availability, and links up to date so
                members can discover and book sessions with you.
              </p>
            </div>
            {viewer.user && (
              <Link
                href={`/professionals/${viewer.user.id}`}
                className={buttonStyles({ variant: "secondary", size: "sm" })}
              >
                Public Profile
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>

          {/* Onboarding Progress Banner */}
          <section className="veyra-card rounded-2xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-[#F5F7FF]">
                {completion.percentage === 100
                  ? "Profile complete — ready to discover and connect"
                  : `Profile completion: ${completion.percentage}%`}
              </p>
              <Badge variant={completion.percentage >= 80 ? "emerald" : "cyan"}>
                {completion.percentage}%
              </Badge>
            </div>
            <div
              role="progressbar"
              aria-valuenow={completion.percentage}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Profile completion progress"
              className="h-2 w-full overflow-hidden rounded-full bg-white/[0.08]"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#54E5FF] to-[#8B5CF6] transition-all duration-300"
                style={{ width: `${completion.percentage}%` }}
              />
            </div>
            {completion.missing.length > 0 && (
              <p className="text-xs text-[#A5AEC5]">
                Remaining: {completion.missing.join(" · ")}
              </p>
            )}
          </section>

          <ProfileEditorForm profile={profile} demoMode={viewer.demoMode} />

          <VerificationRequestCard
            isVerified={Boolean(viewer.profile?.is_verified)}
            requests={verificationRequests}
            demoMode={viewer.demoMode}
          />
        </div>
      </div>
    </SiteShell>
  );
}
