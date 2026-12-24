import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Briefcase,
  Clock,
  ExternalLink,
  Globe2,
  MapPin,
  Star,
} from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { BookingRequestForm } from "@/components/bookings/booking-request-form";
import { StartMessageButton } from "@/components/messages/message-button";
import { getProfessionalById, getViewerContext } from "@/lib/data/queries";
import { getReviewsForProfile } from "@/lib/data/queries-extended";
import { formatShortDate, safeExternalUrl } from "@/lib/utils";

function getBookingFormDefaults() {
  const idempotencyKey = crypto.randomUUID();
  const nextDay = new Date(Date.now() + 24 * 60 * 60 * 1000);
  nextDay.setMinutes(0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  const defaultStart = `${nextDay.getFullYear()}-${pad(nextDay.getMonth() + 1)}-${pad(
    nextDay.getDate()
  )}T${pad(nextDay.getHours())}:00`;
  return { idempotencyKey, defaultStart };
}

export default async function ProfessionalProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [{ profile, isSample }, viewer, reviewSummary] = await Promise.all([
    getProfessionalById(id),
    getViewerContext(),
    getReviewsForProfile(id),
  ]);

  if (!profile) {
    notFound();
  }

  const linkedin = safeExternalUrl(profile.linkedin_url);
  const website = safeExternalUrl(profile.website_url);
  const github = safeExternalUrl(profile.github_url);

  const { idempotencyKey, defaultStart } = getBookingFormDefaults();

  const availabilityLabel =
    profile.availability_status === "available"
      ? "Available for new sessions"
      : profile.availability_status === "limited"
      ? "Limited availability"
      : "Currently unavailable";

  return (
    <SiteShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <Link
          href="/discover"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#A5AEC5] hover:text-[#F5F7FF] transition-colors mb-8"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Discover
        </Link>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left: Profile details */}
          <div className="lg:col-span-8 space-y-6">
            <section className="veyra-card rounded-3xl p-6 sm:p-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                <Avatar src={profile.avatar_url} name={profile.full_name} size="xl" />
                <div className="flex-1 min-w-0 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#F5F7FF] sm:text-3xl">
                      {profile.full_name}
                    </h1>
                    {profile.is_verified && (
                      <Badge variant="cyan">
                        <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        Verified
                      </Badge>
                    )}
                    {(isSample || profile.is_sample) && (
                      <Badge variant="sample">Sample Profile</Badge>
                    )}
                  </div>

                  <p className="text-base text-[#CBD5E1]">
                    {profile.headline || "VEYRA Member"}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#A5AEC5]">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#77839E]" aria-hidden="true" />
                      {profile.location || "Location unlisted"}
                    </span>
                    {profile.is_remote_available && (
                      <span className="inline-flex items-center gap-1.5 text-[#A6F2FF]">
                        <Globe2 className="h-3.5 w-3.5 text-[#54E5FF]" aria-hidden="true" />
                        Open to remote
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5">
                      <Briefcase className="h-3.5 w-3.5 text-[#77839E]" aria-hidden="true" />
                      {profile.years_experience}+ years experience
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                      {availabilityLabel}
                    </span>
                  </div>

                  {(linkedin || website || github) && (
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      {linkedin && (
                        <a
                          href={linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.04] px-3 py-1.5 text-xs text-[#D7E2F4] hover:border-[#54E5FF]/40"
                        >
                          LinkedIn
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                      {website && (
                        <a
                          href={website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.04] px-3 py-1.5 text-xs text-[#D7E2F4] hover:border-[#54E5FF]/40"
                        >
                          Website
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                      {github && (
                        <a
                          href={github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.04] px-3 py-1.5 text-xs text-[#D7E2F4] hover:border-[#54E5FF]/40"
                        >
                          GitHub
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-7 border-t border-white/[0.08] pt-6">
                <h2 className="font-display text-lg font-semibold text-[#F5F7FF]">
                  About
                </h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#CBD5E1]">
                  {profile.bio || "This member has not added a biography yet."}
                </p>
              </div>
            </section>

            {/* Expertise & Skills */}
            <section className="veyra-card rounded-3xl p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#F5F7FF]">
                  Expertise Categories
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {profile.expertise_categories.length > 0 ? (
                    profile.expertise_categories.map((cat) => (
                      <Badge key={cat} variant="violet">
                        {cat}
                      </Badge>
                    ))
                  ) : (
                    <p className="text-sm text-[#77839E]">No categories listed yet.</p>
                  )}
                </div>
              </div>

              <div className="border-t border-white/[0.08] pt-6">
                <h2 className="font-display text-lg font-semibold text-[#F5F7FF]">
                  Core Skills
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {profile.skills.length > 0 ? (
                    profile.skills.map((skill) => (
                      <Badge key={skill.id} variant="cyan">
                        {skill.name}
                      </Badge>
                    ))
                  ) : (
                    <p className="text-sm text-[#77839E]">No skills listed yet.</p>
                  )}
                </div>
              </div>
            </section>

            {/* Services Offered */}
            <section className="veyra-card rounded-3xl p-6 sm:p-8">
              <h2 className="font-display text-lg font-semibold text-[#F5F7FF]">
                Services Offered
              </h2>
              {profile.services_offered.length > 0 ? (
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {profile.services_offered.map((service) => (
                    <li
                      key={service}
                      className="rounded-xl border border-white/[0.09] bg-[#080B16]/60 px-4 py-3 text-sm text-[#E2E8F0]"
                    >
                      {service}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-[#77839E]">
                  No specific services listed yet.
                </p>
              )}

              {profile.availability_note && (
                <p className="mt-5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-xs text-[#A5AEC5]">
                  <strong className="text-[#F5F7FF]">Availability note:</strong>{" "}
                  {profile.availability_note}
                </p>
              )}
            </section>

            {/* Reviews */}
            <section className="veyra-card rounded-3xl p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold text-[#F5F7FF]">
                  Reviews
                </h2>
                {reviewSummary.averageRating !== null && (
                  <Badge variant="cyan">
                    <Star className="h-3 w-3 fill-[#54E5FF] text-[#54E5FF]" />
                    {reviewSummary.averageRating} / 5 ({reviewSummary.reviews.length})
                  </Badge>
                )}
              </div>

              {reviewSummary.reviews.length === 0 ? (
                <p className="text-sm text-[#77839E]">
                  No completed booking reviews yet. Reviews appear here after
                  participants complete a session.
                </p>
              ) : (
                <ul className="space-y-4">
                  {reviewSummary.reviews.map((review) => (
                    <li
                      key={review.id}
                      className="rounded-2xl border border-white/[0.08] bg-[#080B16]/55 p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <Avatar
                            src={review.reviewer?.avatar_url}
                            name={review.reviewer?.full_name ?? "Member"}
                            size="sm"
                          />
                          <div>
                            <p className="text-sm font-medium text-[#F5F7FF]">
                              {review.reviewer?.full_name ?? "VEYRA Member"}
                            </p>
                            <p className="text-[11px] text-[#77839E]">
                              {formatShortDate(review.created_at)}
                            </p>
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#9FEFFF]">
                          <Star className="h-3.5 w-3.5 fill-[#54E5FF] text-[#54E5FF]" />
                          {review.rating}.0
                        </span>
                      </div>
                      {review.comment && (
                        <p className="text-sm leading-relaxed text-[#CBD5E1]">
                          {review.comment}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* Right: Booking Request & Message panel */}
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-24 space-y-4">
              <BookingRequestForm
                professionalId={profile.id}
                professionalName={profile.full_name}
                isSample={isSample || profile.is_sample}
                demoMode={viewer.demoMode}
                isAuthenticated={Boolean(viewer.user)}
                isSelf={viewer.user?.id === profile.id}
                idempotencyKey={idempotencyKey}
                defaultStart={defaultStart}
              />
              {viewer.user?.id !== profile.id && (
                <StartMessageButton
                  recipientId={profile.id}
                  disabled={viewer.demoMode || isSample || profile.is_sample}
                />
              )}
            </div>
          </aside>
        </div>
      </div>
    </SiteShell>
  );
}
