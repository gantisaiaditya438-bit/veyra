import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Globe2, MapPin, Sparkles } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { MatchExplanation, ProfessionalProfile } from "@/types";

interface ProfessionalCardProps {
  profile: ProfessionalProfile;
  match?: MatchExplanation;
  showMatchBadge?: boolean;
  className?: string;
}

const AVAILABILITY_META = {
  available: { label: "Available", dot: "bg-emerald-400" },
  limited: { label: "Limited", dot: "bg-amber-400" },
  unavailable: { label: "Booked", dot: "bg-slate-400" },
};

export function ProfessionalCard({
  profile,
  match,
  showMatchBadge = false,
  className,
}: ProfessionalCardProps) {
  const availability = AVAILABILITY_META[profile.availability_status];
  const isProfileComplete =
    Boolean(profile.headline.trim()) &&
    profile.bio.trim().length >= 30 &&
    profile.skills.length >= 1;
  const experienceLabel =
    profile.years_experience > 0
      ? `${profile.years_experience}+ yrs exp.`
      : "Emerging / Student";

  return (
    <article
      className={cn(
        "veyra-card veyra-card-hover group relative flex h-full flex-col rounded-2xl p-5 sm:p-6",
        className
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <Avatar src={profile.avatar_url} name={profile.full_name} size="md" />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h3 className="truncate font-display text-base font-semibold text-[#F5F7FF] group-hover:text-[#9FEFFF] transition-colors">
                {profile.full_name}
              </h3>
              {profile.is_verified && (
                <BadgeCheck
                  className="h-4 w-4 shrink-0 text-[#54E5FF]"
                  aria-label="Verified by administrator"
                />
              )}
            </div>
            <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[#A5AEC5]">
              {profile.headline || "Member of the VEYRA experience network"}
            </p>
          </div>
        </div>

        <span
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-[#CBD5E1]"
          title={`Availability: ${availability.label}`}
        >
          <span className={cn("h-1.5 w-1.5 rounded-full", availability.dot)} />
          {availability.label}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#A5AEC5]">
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-[#77839E]" aria-hidden="true" />
          {profile.location || "Location unlisted"}
        </span>
        {profile.is_remote_available && (
          <span className="inline-flex items-center gap-1.5 text-[#A6F2FF]">
            <Globe2 className="h-3.5 w-3.5 text-[#54E5FF]" aria-hidden="true" />
            Remote
          </span>
        )}
        <span>{experienceLabel}</span>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {profile.is_sample && <Badge variant="sample">Sample</Badge>}
        {profile.expertise_categories.slice(0, 2).map((category) => (
          <Badge key={category} variant="violet">
            {category}
          </Badge>
        ))}
        {profile.skills.slice(0, 3).map((skill) => (
          <Badge key={skill.id} variant="default">
            {skill.name}
          </Badge>
        ))}
      </div>

      {showMatchBadge && match && match.reasons.length > 0 && (
        <div className="mt-4 rounded-xl border border-[#54E5FF]/18 bg-[#54E5FF]/[0.05] px-3 py-2">
          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#9FEFFF]">
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3 w-3 text-[#54E5FF]" aria-hidden="true" />
              Match relevance
            </span>
            <span>{match.score}%</span>
          </div>
          <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#A5AEC5]">
            {match.reasons[0]}
          </p>
        </div>
      )}

      <div className="mt-auto flex items-center justify-between border-t border-white/[0.08] pt-4 mt-5">
        <span className="text-[11px] text-[#77839E]">
          {profile.services_offered.length > 0
            ? `${profile.services_offered.length} service${
                profile.services_offered.length === 1 ? "" : "s"
              } offered`
            : isProfileComplete
            ? "Open to connect"
            : "Profile in progress"}
        </span>
        <Link
          href={`/professionals/${profile.id}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#54E5FF] transition-colors hover:text-[#9FEFFF] after:absolute after:inset-0 after:rounded-2xl"
        >
          View Profile
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>
    </article>
  );
}
