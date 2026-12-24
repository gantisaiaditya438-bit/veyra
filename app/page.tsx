import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Compass,
  FolderKanban,
  Handshake,
  Lightbulb,
  Network,
  UserPlus,
} from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { HeroSection } from "@/components/hero/hero-section";
import { Reveal } from "@/components/ui/reveal";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { ProfessionalCard } from "@/components/profiles/professional-card";
import { OpportunityCard } from "@/components/opportunities/opportunity-card";
import { getOpportunities, getProfessionals } from "@/lib/data/queries";

const NETWORK_PILLARS = [
  {
    title: "Mentorship",
    description:
      "Learn directly from seasoned operators, researchers, and former executives willing to share hard-won perspective.",
    icon: Lightbulb,
    accent: "text-[#54E5FF] bg-[#54E5FF]/12 border-[#54E5FF]/25",
    href: "/discover?category=Mentorship",
  },
  {
    title: "Consulting",
    description:
      "Book focused advisory sessions for architecture reviews, fundraising readiness, regulatory strategy, and leadership.",
    icon: Compass,
    accent: "text-[#C9B4FF] bg-[#8B5CF6]/14 border-[#8B5CF6]/28",
    href: "/discover?category=Consulting",
  },
  {
    title: "Projects",
    description:
      "Collaborate on scoped audits, fractional mandates, commercialization pilots, and cross-functional initiatives.",
    icon: FolderKanban,
    accent: "text-emerald-300 bg-emerald-500/12 border-emerald-500/25",
    href: "/opportunities?category=Projects",
  },
  {
    title: "Business Connections",
    description:
      "Meet independent board observers, strategic partners, and trusted advisors across industries and regions.",
    icon: Handshake,
    accent: "text-sky-300 bg-sky-500/12 border-sky-500/25",
    href: "/discover?category=Business%20Connections",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Create Your Profile",
    description:
      "Share your career depth, domains of expertise, services, availability, and links in a refined public profile.",
    icon: UserPlus,
  },
  {
    step: "02",
    title: "Discover Expertise",
    description:
      "Search and filter by skills, category, and location with transparent, explainable matching signals.",
    icon: Network,
  },
  {
    step: "03",
    title: "Connect",
    description:
      "Send structured booking requests, post or apply to opportunities, and manage every collaboration from one dashboard.",
    icon: Briefcase,
  },
];

export default async function HomePage() {
  const [proResult, oppResult] = await Promise.all([
    getProfessionals(),
    getOpportunities(),
  ]);

  const featuredProfessionals = proResult.profiles.slice(0, 6);
  const featuredOpportunities = oppResult.opportunities.slice(0, 3);

  const usingSampleProfiles = proResult.status === "demo";
  const usingSampleOpps = oppResult.status === "demo";

  return (
    <SiteShell>
      {/* Hero with interactive 3D network sphere */}
      <HeroSection />

      {/* 1. Explore the Network */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <Reveal>
          <div className="max-w-2xl space-y-3">
            <Badge variant="cyan">Explore the Network</Badge>
            <h2 className="font-display text-3xl font-semibold tracking-[-0.02em] text-[#F5F7FF] sm:text-4xl">
              Where experience continues to create value.
            </h2>
            <p className="text-base leading-relaxed text-[#A5AEC5]">
              Whether you are sharing decades of insight or building something new,
              VEYRA brings clarity to high-trust professional collaboration.
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {NETWORK_PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <Reveal key={pillar.title} delay={idx * 0.06}>
                <Link
                  href={pillar.href}
                  className="veyra-card veyra-card-hover group flex h-full flex-col rounded-2xl p-6"
                >
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl border ${pillar.accent}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-semibold text-[#F5F7FF] group-hover:text-[#9FEFFF] transition-colors">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#A5AEC5]">
                    {pillar.description}
                  </p>
                  <span className="mt-auto pt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#54E5FF]">
                    Explore
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* 2. Featured Professionals */}
      <section className="border-y border-white/[0.06] bg-[#0B1020]/55">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
          <Reveal>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="violet">Featured Professionals</Badge>
                  {usingSampleProfiles && (
                    <Badge variant="sample">Sample showcase data</Badge>
                  )}
                </div>
                <h2 className="font-display text-3xl font-semibold tracking-[-0.02em] text-[#F5F7FF] sm:text-4xl">
                  Seasoned perspectives across disciplines.
                </h2>
                <p className="text-base text-[#A5AEC5]">
                  {usingSampleProfiles
                    ? "Preview representative sample profiles below. Real member profiles appear automatically once connected to Supabase."
                    : "Explore professionals ready for mentorship, advisory sessions, and project collaborations."}
                </p>
              </div>
              <Link
                href="/discover"
                className={buttonStyles({ variant: "secondary", size: "md" })}
              >
                Browse All
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          {featuredProfessionals.length > 0 ? (
            <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {featuredProfessionals.map((profile, idx) => (
                <Reveal key={profile.id} delay={idx * 0.05}>
                  <ProfessionalCard profile={profile} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="mt-10 veyra-card rounded-2xl p-10 text-center space-y-3">
              <p className="font-display text-lg font-semibold text-[#F5F7FF]">
                {proResult.status === "error"
                  ? "Unable to load member profiles right now."
                  : "No live profiles published yet."}
              </p>
              <p className="mx-auto max-w-md text-sm text-[#A5AEC5]">
                {proResult.status === "error"
                  ? "Please try refreshing in a moment."
                  : "Be among the first professionals or students to publish your profile on VEYRA."}
              </p>
              <Link
                href="/settings/profile"
                className={buttonStyles({ variant: "primary", size: "sm", className: "mt-2" })}
              >
                Complete Your Profile
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 3. Discover Opportunities */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <Reveal>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="cyan">Discover Opportunities</Badge>
                {usingSampleOpps && (
                  <Badge variant="sample">Sample opportunities</Badge>
                )}
              </div>
              <h2 className="font-display text-3xl font-semibold tracking-[-0.02em] text-[#F5F7FF] sm:text-4xl">
                Meaningful advisory, fractional, and project work.
              </h2>
              <p className="text-base text-[#A5AEC5]">
                Browse open briefs shared across the network, or sign in to publish
                an opportunity and review applicants directly.
              </p>
            </div>
            <Link
              href="/opportunities"
              className={buttonStyles({ variant: "secondary", size: "md" })}
            >
              View Marketplace
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        {featuredOpportunities.length > 0 ? (
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {featuredOpportunities.map((opportunity, idx) => (
              <Reveal key={opportunity.id} delay={idx * 0.06}>
                <OpportunityCard
                  opportunity={opportunity}
                  href={`/opportunities/${opportunity.id}`}
                />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="mt-10 veyra-card rounded-2xl p-10 text-center space-y-3">
            <p className="font-display text-lg font-semibold text-[#F5F7FF]">
              {oppResult.status === "error"
                ? "Unable to load opportunities right now."
                : "No live opportunities posted yet."}
            </p>
            <p className="mx-auto max-w-md text-sm text-[#A5AEC5]">
              {oppResult.status === "error"
                ? "Please check your connection and try again shortly."
                : "Publish an advisory, mentorship, fractional, or project brief to kick off the marketplace."}
            </p>
            <Link
              href="/opportunities"
              className={buttonStyles({ variant: "primary", size: "sm", className: "mt-2" })}
            >
              Post Opportunity
            </Link>
          </div>
        )}
      </section>

      {/* 4. How VEYRA Works */}
      <section
        id="how-it-works"
        className="border-y border-white/[0.06] bg-[#0B1020]/45 scroll-mt-20"
      >
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center space-y-3">
              <Badge variant="violet">How VEYRA Works</Badge>
              <h2 className="font-display text-3xl font-semibold tracking-[-0.02em] text-[#F5F7FF] sm:text-4xl">
                Built for calm, purposeful connections.
              </h2>
              <p className="text-base text-[#A5AEC5]">
                Three clear steps from publishing your expertise to scheduling your
                next collaboration.
              </p>
            </div>
          </Reveal>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.step} delay={idx * 0.08}>
                  <div className="veyra-card relative h-full rounded-2xl p-7">
                    <div className="flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#54E5FF]/25 bg-[#54E5FF]/10 text-[#54E5FF]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <span className="font-display text-3xl font-semibold text-white/[0.12]">
                        {item.step}
                      </span>
                    </div>
                    <h3 className="mt-6 font-display text-xl font-semibold text-[#F5F7FF]">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#A5AEC5]">
                      {item.description}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Join the Network CTA */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-white/[0.12] bg-gradient-to-br from-[#111930] via-[#0E1528] to-[#151230] px-6 py-14 text-center sm:px-12 sm:py-20">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-[#54E5FF]/14 blur-[90px]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-[#8B5CF6]/18 blur-[100px]"
            />
            <div className="relative mx-auto max-w-2xl space-y-5">
              <Badge variant="cyan">Join the Network</Badge>
              <h2 className="font-display text-3xl font-semibold tracking-[-0.02em] text-[#F5F7FF] sm:text-5xl">
                Where experience continues.
              </h2>
              <p className="text-base leading-relaxed text-[#A5AEC5] sm:text-lg">
                Build your profile, share your expertise on your own schedule, or
                connect with proven minds who have solved the challenges ahead of you.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3.5 pt-3">
                <Link
                  href="/signup"
                  className={buttonStyles({ variant: "primary", size: "lg" })}
                >
                  Join VEYRA
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/discover"
                  className={buttonStyles({ variant: "secondary", size: "lg" })}
                >
                  Explore Professionals
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </SiteShell>
  );
}
