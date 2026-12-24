import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  FileText,
  MessageSquare,
  Sparkles,
  UserCog,
} from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { DashboardSidebar } from "@/components/dashboard/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { ProfessionalCard } from "@/components/profiles/professional-card";
import { OpportunityStatusSelect } from "@/components/opportunities/opportunity-status-select";
import {
  getProfessionals,
  getUserApplications,
  getUserBookings,
  getViewerContext,
} from "@/lib/data/queries";
import {
  getUserConversations,
  getUserPostedOpportunities,
} from "@/lib/data/queries-extended";
import { recommendProfessionalsForUser } from "@/lib/matching/engine";
import { getIntegrationStatuses } from "@/lib/integrations/boundaries";
import { computeProfileCompletion, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Dashboard",
};

const BOOKING_BADGE: Record<string, "amber" | "emerald" | "rose" | "default" | "cyan"> = {
  pending: "amber",
  accepted: "emerald",
  declined: "rose",
  cancelled: "default",
  completed: "cyan",
};

export default async function DashboardPage() {
  const viewer = await getViewerContext();

  if (!viewer.demoMode && !viewer.user) {
    redirect("/login?next=/dashboard");
  }

  const [bookings, applications, proResult, postedOpps, conversations] =
    await Promise.all([
      viewer.user
        ? getUserBookings(viewer.user.id)
        : Promise.resolve({ incoming: [], outgoing: [] }),
      viewer.user
        ? getUserApplications(viewer.user.id)
        : Promise.resolve({ submitted: [], received: [] }),
      getProfessionals(),
      viewer.user ? getUserPostedOpportunities(viewer.user.id) : Promise.resolve([]),
      viewer.user ? getUserConversations(viewer.user.id) : Promise.resolve([]),
    ]);

  // Strictly exclude the current user even before their profile row is complete
  const otherProfiles = proResult.profiles.filter(
    (p) => !viewer.user || p.id !== viewer.user.id
  );
  const recommendations = recommendProfessionalsForUser(
    viewer.profile,
    otherProfiles,
    3
  );
  const unreadMessages = conversations.reduce((sum, c) => sum + c.unread_count, 0);

  const completion = viewer.profile
    ? computeProfileCompletion(viewer.profile)
    : { percentage: 0, missing: ["Full name", "Professional headline", "Bio", "Skills"] };

  const upcomingBookings = [...bookings.incoming, ...bookings.outgoing].filter(
    (b) => b.status === "accepted" && new Date(b.scheduled_start) > new Date()
  );
  const pendingRequests = bookings.incoming.filter((b) => b.status === "pending");
  const integrations = getIntegrationStatuses();

  return (
    <SiteShell hideFooter>
      <div className="flex min-h-[calc(100vh-4.5rem)] flex-col lg:flex-row">
        <DashboardSidebar
          isAuthenticated={Boolean(viewer.user)}
          isAdmin={viewer.profile?.role === "admin"}
        />

        <div className="flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10 max-w-6xl">
          {/* Header */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Badge variant={viewer.demoMode ? "sample" : "cyan"}>
                  {viewer.demoMode ? "Demo Mode Workspace" : "Member Workspace"}
                </Badge>
              </div>
              <h1 className="mt-2 font-display text-2xl font-semibold tracking-[-0.02em] text-[#F5F7FF] sm:text-3xl">
                {viewer.profile?.full_name
                  ? `Welcome back, ${viewer.profile.full_name.split(" ")[0]}`
                  : viewer.demoMode
                  ? "Dashboard Preview"
                  : "Welcome to VEYRA"}
              </h1>
              <p className="mt-1 text-sm text-[#A5AEC5]">
                {viewer.demoMode
                  ? "Connect Supabase credentials to unlock live accounts, bookings, and applications."
                  : "Track your profile progress, upcoming sessions, and opportunity activity."}
              </p>
            </div>
            <Link
              href="/settings/profile"
              className={buttonStyles({ variant: "secondary", size: "md" })}
            >
              <UserCog className="h-4 w-4 text-[#54E5FF]" />
              Edit Profile
            </Link>
          </div>

          {/* Metrics sourced directly from real data (or clearly zero in demo) */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="veyra-card rounded-2xl p-5">
              <p className="text-xs font-medium text-[#A5AEC5]">Profile completion</p>
              <p className="mt-2 font-display text-3xl font-semibold text-[#F5F7FF]">
                {viewer.demoMode ? "—" : `${completion.percentage}%`}
              </p>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#54E5FF] to-[#8B5CF6]"
                  style={{ width: `${viewer.demoMode ? 0 : completion.percentage}%` }}
                />
              </div>
            </div>

            <div className="veyra-card rounded-2xl p-5">
              <p className="text-xs font-medium text-[#A5AEC5]">Upcoming bookings</p>
              <p className="mt-2 font-display text-3xl font-semibold text-[#F5F7FF]">
                {upcomingBookings.length}
              </p>
              <p className="mt-2 text-xs text-[#77839E]">Accepted future sessions</p>
            </div>

            <div className="veyra-card rounded-2xl p-5">
              <p className="text-xs font-medium text-[#A5AEC5]">Booking requests</p>
              <p className="mt-2 font-display text-3xl font-semibold text-[#54E5FF]">
                {pendingRequests.length}
              </p>
              <p className="mt-2 text-xs text-[#77839E]">Awaiting your response</p>
            </div>

            <div className="veyra-card rounded-2xl p-5">
              <p className="text-xs font-medium text-[#A5AEC5]">Messages</p>
              <p className="mt-2 font-display text-3xl font-semibold text-[#F5F7FF]">
                {unreadMessages}
              </p>
              <p className="mt-2 text-xs text-[#77839E]">
                Unread · {conversations.length} thread{conversations.length === 1 ? "" : "s"}
              </p>
            </div>
          </div>

          {/* Profile Completion Guidance */}
          {!viewer.demoMode && completion.missing.length > 0 && (
            <section className="mt-6 veyra-card rounded-2xl p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#F5F7FF]">
                  Complete your profile for stronger matches
                </p>
                <p className="text-xs text-[#A5AEC5]">
                  Still missing: {completion.missing.slice(0, 4).join(", ")}
                </p>
              </div>
              <Link
                href="/settings/profile"
                className={buttonStyles({ variant: "primary", size: "sm" })}
              >
                Finish Profile
              </Link>
            </section>
          )}

          {/* Two-column activity */}
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <section className="veyra-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-[#F5F7FF] flex items-center gap-2">
                  <CalendarClock className="h-4 w-4 text-[#54E5FF]" />
                  Recent Bookings
                </h2>
                <Link
                  href="/bookings"
                  className="text-xs font-semibold text-[#54E5FF] hover:underline"
                >
                  Manage all
                </Link>
              </div>

              {bookings.incoming.length === 0 && bookings.outgoing.length === 0 ? (
                <p className="text-sm text-[#A5AEC5] py-6">
                  {viewer.demoMode
                    ? "Connect Supabase to view and manage live booking requests."
                    : "No bookings yet. Explore professionals to request your first session."}
                </p>
              ) : (
                <ul className="space-y-3">
                  {[...bookings.incoming, ...bookings.outgoing]
                    .slice(0, 4)
                    .map((b) => (
                      <li
                        key={b.id}
                        className="rounded-xl border border-white/[0.08] bg-[#080B16]/60 p-3.5 flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[#F5F7FF]">
                            {b.topic}
                          </p>
                          <p className="mt-0.5 text-xs text-[#A5AEC5]">
                            {formatDateTime(b.scheduled_start)} · {b.duration_minutes} min
                          </p>
                        </div>
                        <Badge variant={BOOKING_BADGE[b.status] ?? "default"}>
                          {b.status}
                        </Badge>
                      </li>
                    ))}
                </ul>
              )}
            </section>

            <section className="veyra-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-[#F5F7FF] flex items-center gap-2">
                  <FileText className="h-4 w-4 text-[#8B5CF6]" />
                  Applications ({applications.submitted.length + applications.received.length})
                </h2>
                <Link
                  href="/opportunities"
                  className="text-xs font-semibold text-[#54E5FF] hover:underline"
                >
                  Marketplace
                </Link>
              </div>

              {applications.submitted.length === 0 && applications.received.length === 0 ? (
                <p className="text-sm text-[#A5AEC5] py-6">
                  {viewer.demoMode
                    ? "Connect Supabase to submit applications and review applicants."
                    : "No opportunity applications yet."}
                </p>
              ) : (
                <div className="space-y-4">
                  {applications.submitted.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#77839E]">
                        Sent ({applications.submitted.length})
                      </p>
                      <ul className="space-y-2.5">
                        {applications.submitted.slice(0, 3).map((app) => (
                          <li
                            key={app.id}
                            className="rounded-xl border border-white/[0.08] bg-[#080B16]/60 p-3 flex items-start justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-[#F5F7FF]">
                                {app.opportunity?.title ?? "Opportunity"}
                              </p>
                              <p className="mt-0.5 text-xs text-[#A5AEC5]">
                                {app.opportunity?.category}
                              </p>
                            </div>
                            <Badge variant="cyan">{app.status}</Badge>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {applications.received.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#77839E]">
                        Received ({applications.received.length})
                      </p>
                      <ul className="space-y-2.5">
                        {applications.received.slice(0, 3).map((app) => (
                          <li
                            key={app.id}
                            className="rounded-xl border border-white/[0.08] bg-[#080B16]/60 p-3 flex items-start justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-[#F5F7FF]">
                                {app.applicant?.full_name ?? "Applicant"}
                              </p>
                              <p className="truncate mt-0.5 text-xs text-[#A5AEC5]">
                                {app.opportunity?.title}
                              </p>
                            </div>
                            <Badge variant="violet">{app.status}</Badge>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>

          {/* Messages Preview */}
          {!viewer.demoMode && (
            <section className="mt-6 veyra-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-[#F5F7FF] flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-[#54E5FF]" />
                  Messages
                </h2>
                <Link
                  href="/messages"
                  className="text-xs font-semibold text-[#54E5FF] hover:underline"
                >
                  Open inbox
                </Link>
              </div>
              {conversations.length === 0 ? (
                <p className="text-sm text-[#A5AEC5]">
                  No conversations yet. Visit any member profile to start a message.
                </p>
              ) : (
                <ul className="grid gap-3 sm:grid-cols-2">
                  {conversations.slice(0, 4).map((conv) => (
                    <li key={conv.id}>
                      <Link
                        href={`/messages?c=${conv.id}`}
                        className="block rounded-xl border border-white/[0.08] bg-[#080B16]/60 p-3.5 hover:border-[#54E5FF]/35 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-medium text-[#F5F7FF]">
                            {conv.other_participant?.full_name ?? "VEYRA Member"}
                          </p>
                          {conv.unread_count > 0 && (
                            <Badge variant="cyan">{conv.unread_count} new</Badge>
                          )}
                        </div>
                        <p className="mt-1 truncate text-xs text-[#A5AEC5]">
                          {conv.last_message?.body ?? "No messages yet"}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {/* Posted Opportunities */}
          {!viewer.demoMode && (
            <section className="mt-8 veyra-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold text-[#F5F7FF]">
                  Posted Opportunities ({postedOpps.length})
                </h2>
                <Link
                  href="/opportunities"
                  className="text-xs font-semibold text-[#54E5FF] hover:underline"
                >
                  Open Marketplace
                </Link>
              </div>
              {postedOpps.length === 0 ? (
                <p className="text-sm text-[#A5AEC5]">
                  You have not posted any opportunities yet.
                </p>
              ) : (
                <ul className="space-y-3">
                  {postedOpps.map((opp) => (
                    <li
                      key={opp.id}
                      className="rounded-xl border border-white/[0.08] bg-[#080B16]/60 p-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <Link
                          href={`/opportunities/${opp.id}`}
                          className="truncate text-sm font-medium text-[#F5F7FF] hover:text-[#54E5FF]"
                        >
                          {opp.title}
                        </Link>
                        <p className="mt-0.5 text-xs text-[#A5AEC5]">
                          {opp.category} · {opp.applications_count ?? 0} applicant
                          {opp.applications_count === 1 ? "" : "s"}
                        </p>
                      </div>
                      <OpportunityStatusSelect
                        opportunityId={opp.id}
                        initialStatus={opp.status}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {/* Recommended Professionals */}
          <section className="mt-10 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold text-[#F5F7FF] flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#54E5FF]" />
                Recommended Professionals
              </h2>
              <Link
                href="/discover"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#54E5FF] hover:underline"
              >
                Discover more
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {recommendations.length > 0 ? (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {recommendations.map(({ profile, match }) => (
                  <ProfessionalCard
                    key={profile.id}
                    profile={profile}
                    match={match}
                    showMatchBadge
                  />
                ))}
              </div>
            ) : (
              <div className="veyra-card rounded-2xl p-8 text-sm text-[#A5AEC5]">
                No other members are available to recommend yet. Invite colleagues
                or check back as the network grows.
              </div>
            )}
          </section>

          {/* Planned Platform Integration Boundaries */}
          <section className="mt-10 veyra-card rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-[#F5F7FF]">
              Platform Roadmap &amp; Integration Boundaries
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {integrations.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-white/[0.08] bg-[#080B16]/55 p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#F5F7FF]">
                      {item.name}
                    </span>
                    {item.configured ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Badge variant="sample">Boundary ready</Badge>
                    )}
                  </div>
                  <p className="text-[11px] leading-relaxed text-[#77839E]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </SiteShell>
  );
}
