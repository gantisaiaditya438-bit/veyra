import type {
  MatchExplanation,
  Opportunity,
  ProfessionalProfile,
} from "@/types";

export interface MatchTarget {
  skills: string[];
  categories: string[];
  preferRemote?: boolean;
  query?: string;
}

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

/**
 * Explainable deterministic matching engine.
 * Designed as an isolated module so future Silvi AI semantic matching or
 * vector embeddings can replace or augment scoring without changing UI consumers.
 */
export function explainProfessionalMatch(
  profile: ProfessionalProfile,
  target: MatchTarget
): MatchExplanation {
  const targetSkills = new Set(target.skills.map(normalize).filter(Boolean));
  const targetCategories = new Set(target.categories.map(normalize).filter(Boolean));
  const normalizedQuery = normalize(target.query ?? "");

  const matchedSkills: string[] = [];
  const matchedCategories: string[] = [];
  const reasons: string[] = [];

  for (const skill of profile.skills) {
    const slugMatch = targetSkills.has(normalize(skill.slug));
    const nameMatch = targetSkills.has(normalize(skill.name));
    if (slugMatch || nameMatch) {
      matchedSkills.push(skill.name);
    }
  }

  for (const category of profile.expertise_categories) {
    if (targetCategories.has(normalize(category))) {
      matchedCategories.push(category);
    }
  }

  let score = 0;

  if (targetSkills.size > 0) {
    const skillRatio = matchedSkills.length / targetSkills.size;
    score += Math.round(skillRatio * 55);
    if (matchedSkills.length > 0) {
      reasons.push(
        `Matches ${matchedSkills.length} of ${targetSkills.size} selected skill${
          targetSkills.size === 1 ? "" : "s"
        }: ${matchedSkills.join(", ")}`
      );
    }
  }

  if (targetCategories.size > 0) {
    const catRatio = matchedCategories.length / targetCategories.size;
    score += Math.round(catRatio * 30);
    if (matchedCategories.length > 0) {
      reasons.push(`Aligned with ${matchedCategories.join(", ")}`);
    }
  }

  if (normalizedQuery) {
    const haystack = [
      profile.full_name,
      profile.headline,
      profile.bio,
      ...profile.skills.map((s) => s.name),
      ...profile.expertise_categories,
      ...profile.services_offered,
    ]
      .join(" ")
      .toLowerCase();

    const terms = normalizedQuery.split(/\s+/).filter((t) => t.length > 1);
    const hitCount = terms.filter((t) => haystack.includes(t)).length;
    if (terms.length > 0 && hitCount > 0) {
      score += Math.round((hitCount / terms.length) * 15);
      reasons.push(
        `Matches ${hitCount}/${terms.length} search keyword${terms.length === 1 ? "" : "s"}`
      );
    }
  }

  if (target.preferRemote && profile.is_remote_available) {
    score = Math.min(100, score + 5);
    reasons.push("Available for remote collaboration");
  }

  // Fallback baseline when no active target filters exist
  if (targetSkills.size === 0 && targetCategories.size === 0 && !normalizedQuery) {
    const experienceBonus = Math.min(10, Math.floor(profile.years_experience / 3));
    const availabilityBonus = profile.availability_status === "available" ? 10 : 5;
    score = Math.min(100, 60 + experienceBonus + availabilityBonus);
    reasons.push(`${profile.years_experience}+ years of domain experience`);
    if (profile.availability_status === "available") {
      reasons.push("Currently accepting new engagements");
    }
  }

  return {
    score: Math.min(100, score),
    matchedSkills,
    matchedCategories,
    reasons,
  };
}

export function recommendProfessionalsForUser(
  viewer: Pick<ProfessionalProfile, "id" | "skills" | "expertise_categories" | "is_remote_available"> | null,
  candidates: ProfessionalProfile[],
  limit = 4
): Array<{ profile: ProfessionalProfile; match: MatchExplanation }> {
  const target: MatchTarget = viewer
    ? {
        skills: viewer.skills.map((s) => s.name),
        categories: viewer.expertise_categories,
        preferRemote: viewer.is_remote_available,
      }
    : { skills: [], categories: [] };

  return candidates
    .filter((c) => !viewer || c.id !== viewer.id)
    .map((profile) => ({
      profile,
      match: explainProfessionalMatch(profile, target),
    }))
    .sort((a, b) => b.match.score - a.match.score || b.profile.years_experience - a.profile.years_experience)
    .slice(0, limit);
}

export function explainOpportunityMatch(
  opportunity: Opportunity,
  skills: string[],
  categories: string[]
): { score: number; matchedSkills: string[]; reason: string } {
  const skillSet = new Set(skills.map(normalize));
  const categorySet = new Set(categories.map(normalize));
  const matchedSkills = opportunity.required_skills.filter((s) =>
    skillSet.has(normalize(s))
  );

  let score = 0;
  if (opportunity.required_skills.length > 0 && skillSet.size > 0) {
    score += Math.round((matchedSkills.length / opportunity.required_skills.length) * 70);
  }
  if (categorySet.has(normalize(opportunity.category))) {
    score += 30;
  }

  const reason =
    matchedSkills.length > 0
      ? `Matches your skills: ${matchedSkills.join(", ")}`
      : categorySet.has(normalize(opportunity.category))
      ? `Fits your ${opportunity.category} expertise`
      : "Open opportunity in the VEYRA network";

  return { score: Math.min(100, score), matchedSkills, reason };
}
