import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarClock, Clock } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { DashboardSidebar } from "@/components/dashboard/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { BookingStatusControls } from "@/components/bookings/booking-status-controls";
import { ApplicationReviewControls } from "@/components/opportunities/application-review-controls";
import { ReviewForm } from "@/components/reviews/review-form";
import {
  getUserApplications,
  getUserBookings,
  getViewerContext,
} from "@/lib/data/queries";
import { getMyReviewedBookingIds } from "@/lib/data/queries-extended";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Bookings",
};

const STATUS_BADGE: Record<string, "amber" | "emerald" | "rose" | "default" | "cyan"> = {
  pending: "amber",
  accepted: "emerald",
  declined: "rose",
  cancelled: "default",
  completed: "cyan",
};

export default async function BookingsPage() {
  const viewer = await getViewerContext();

  if (!viewer.demoMode && !viewer.user) {
    redirect("/login?next=/bookings");
  }

  const [{ incoming, outgoing }, applications, reviewedIds] = viewer.user
    ? await Promise.all([
        getUserBookings(viewer.user.id),
        getUserApplications(viewer.user.id),
        getMyReviewedBookingIds(viewer.user.id),
      ])
    : [
        { incoming: [], outgoing: [] },
        { submitted: [], received: [] },
        [] as string[],
      ];
  const reviewedSet = new Set(reviewedIds);

  return (
    <SiteShell hideFooter>
      <div className="flex min-h-[calc(100vh-4.5rem)] flex-col lg:flex-row">
        <DashboardSidebar
          isAuthenticated={Boolean(viewer.user)}
          isAdmin={viewer.profile?.role === "admin"}
        />

        <div className="flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10 max-w-5xl space-y-10">
          <div className="space-y-2">
            <Badge variant={viewer.demoMode ? "sample" : "cyan"}>
              {viewer.demoMode ? "Demo Mode" : "Session Management"}
            </Badge>
            <h1 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#F5F7FF] sm:text-3xl">
              Bookings &amp; Requests
            </h1>
            <p className="text-sm text-[#A5AEC5]">
              Review incoming requests, accept or decline sessions, and track your
              scheduled conversations.
            </p>
          </div>

          {viewer.demoMode ? (
            <div className="veyra-card rounded-2xl p-8 space-y-4">
              <div className="flex items-center gap-3 text-[#F5F7FF]">
                <CalendarClock className="h-5 w-5 text-[#54E5FF]" />
                <h2 className="font-display text-lg font-semibold">
                  Live bookings require Supabase
                </h2>
              </div>
              <p className="text-sm leading-relaxed text-[#A5AEC5]">
                Bookings are never simulated in Demo Mode. Configure{" "}
                <code className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-xs">
                  NEXT_PUBLIC_SUPABASE_URL
                </code>{" "}
                and run the included migration SQL to activate full booking persistence
                with conflict detection and Row Level Security.
              </p>
              <Link
                href="/discover"
                className={buttonStyles({ variant: "secondary", size: "md" })}
              >
                Explore Sample Directory
              </Link>
            </div>
          ) : (
            <>
              {/* Incoming requests */}
              <section className="space-y-4">
                <h2 className="font-display text-xl font-semibold text-[#F5F7FF]">
                  Incoming Requests ({incoming.length})
                </h2>
                {incoming.length === 0 ? (
                  <div className="veyra-card rounded-2xl p-8 text-sm text-[#A5AEC5]">
                    No incoming booking requests yet.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {incoming.map((booking) => (
                      <article key={booking.id} className="veyra-card rounded-2xl p-5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="space-y-1">
                            <h3 className="font-display text-base font-semibold text-[#F5F7FF]">
                              {booking.topic}
                            </h3>
                            <p className="text-xs text-[#A5AEC5]">
                              Requested by{" "}
                              <strong className="text-[#E2E8F0]">
                                {booking.requester?.full_name ?? "VEYRA Member"}
                              </strong>
                            </p>
                          </div>
                          <Badge variant={STATUS_BADGE[booking.status] ?? "default"}>
                            {booking.status}
                          </Badge>
                        </div>

                        <p className="mt-3 flex items-center gap-2 text-xs text-[#A6F2FF]">
                          <Clock className="h-3.5 w-3.5" />
                          {formatDateTime(booking.scheduled_start)} ·{" "}
                          {booking.duration_minutes} minutes
                        </p>

                        <p className="mt-3 rounded-xl bg-[#080B16]/60 p-3 text-sm text-[#CBD5E1]">
                          {booking.message}
                        </p>

                        {booking.response_note && (
                          <p className="mt-2 text-xs text-[#A5AEC5]">
                            <strong className="text-[#F5F7FF]">Note:</strong>{" "}
                            {booking.response_note}
                          </p>
                        )}

                        <BookingStatusControls
                          bookingId={booking.id}
                          currentStatus={booking.status}
                          role="professional"
                        />
                        {booking.status === "completed" && !reviewedSet.has(booking.id) && (
                          <ReviewForm
                            bookingId={booking.id}
                            revieweeId={booking.requester_id}
                            revieweeName={booking.requester?.full_name ?? "Member"}
                          />
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </section>

              {/* Outgoing requests */}
              <section className="space-y-4">
                <h2 className="font-display text-xl font-semibold text-[#F5F7FF]">
                  Sent Requests ({outgoing.length})
                </h2>
                {outgoing.length === 0 ? (
                  <div className="veyra-card rounded-2xl p-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-[#A5AEC5]">
                      You have not requested any sessions yet.
                    </p>
                    <Link
                      href="/discover"
                      className={buttonStyles({ variant: "primary", size: "sm" })}
                    >
                      Discover Professionals
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {outgoing.map((booking) => (
                      <article key={booking.id} className="veyra-card rounded-2xl p-5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="space-y-1">
                            <h3 className="font-display text-base font-semibold text-[#F5F7FF]">
                              {booking.topic}
                            </h3>
                            <p className="text-xs text-[#A5AEC5]">
                              With{" "}
                              <strong className="text-[#E2E8F0]">
                                {booking.professional?.full_name ?? "VEYRA Member"}
                              </strong>
                            </p>
                          </div>
                          <Badge variant={STATUS_BADGE[booking.status] ?? "default"}>
                            {booking.status}
                          </Badge>
                        </div>

                        <p className="mt-3 flex items-center gap-2 text-xs text-[#A6F2FF]">
                          <Clock className="h-3.5 w-3.5" />
                          {formatDateTime(booking.scheduled_start)} ·{" "}
                          {booking.duration_minutes} minutes
                        </p>

                        <p className="mt-3 rounded-xl bg-[#080B16]/60 p-3 text-sm text-[#CBD5E1]">
                          {booking.message}
                        </p>

                        {booking.response_note && (
                          <p className="mt-2 text-xs text-[#A5AEC5]">
                            <strong className="text-[#F5F7FF]">Response:</strong>{" "}
                            {booking.response_note}
                          </p>
                        )}

                        <BookingStatusControls
                          bookingId={booking.id}
                          currentStatus={booking.status}
                          role="requester"
                        />
                        {booking.status === "completed" && !reviewedSet.has(booking.id) && (
                          <ReviewForm
                            bookingId={booking.id}
                            revieweeId={booking.professional_id}
                            revieweeName={booking.professional?.full_name ?? "Professional"}
                          />
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </section>

              {/* Received opportunity applications review */}
              {applications.received.length > 0 && (
                <section className="space-y-4">
                  <h2 className="font-display text-xl font-semibold text-[#F5F7FF]">
                    Opportunity Applications Received ({applications.received.length})
                  </h2>
                  <div className="space-y-4">
                    {applications.received.map((app) => (
                      <article key={app.id} className="veyra-card rounded-2xl p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h3 className="font-display text-base font-semibold text-[#F5F7FF]">
                              {app.applicant?.full_name ?? "Applicant"}
                            </h3>
                            <p className="text-xs text-[#A5AEC5]">
                              Applied for: {app.opportunity?.title}
                            </p>
                          </div>
                          <Badge variant="violet">{app.status}</Badge>
                        </div>
                        <p className="mt-3 rounded-xl bg-[#080B16]/60 p-3 text-sm text-[#CBD5E1]">
                          {app.cover_note}
                        </p>
                        <ApplicationReviewControls
                          applicationId={app.id}
                          currentStatus={app.status}
                          mode="owner"
                        />
                      </article>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </SiteShell>
  );
}
