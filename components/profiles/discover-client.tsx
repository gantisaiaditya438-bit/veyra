"use client";

import { useMemo, useState } from "react";
import { RotateCcw, Search, SlidersHorizontal, Sparkles } from "lucide-react";
import { ProfessionalCard } from "@/components/profiles/professional-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { explainProfessionalMatch } from "@/lib/matching/engine";
import { EXPERTISE_CATEGORIES } from "@/lib/demo/data";
import type { ProfessionalProfile, Skill } from "@/types";

interface DiscoverClientProps {
  profiles: ProfessionalProfile[];
  skills: Skill[];
  initialCategory?: string;
  isSample: boolean;
}

type SortOption = "relevance" | "experience_desc" | "name_asc" | "availability";

export function DiscoverClient({
  profiles,
  skills,
  initialCategory = "",
  isSample,
}: DiscoverClientProps) {
  const [query, setQuery] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    initialCategory ? [initialCategory] : []
  );
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [locationFilter, setLocationFilter] = useState("");
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("relevance");
  const [showFilters, setShowFilters] = useState(false);

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const toggleSkill = (name: string) => {
    setSelectedSkills((prev) =>
      prev.includes(name) ? prev.filter((s) => s !== name) : [...prev, name]
    );
  };

  const resetFilters = () => {
    setQuery("");
    setSelectedCategories([]);
    setSelectedSkills([]);
    setLocationFilter("");
    setRemoteOnly(false);
    setSortBy("relevance");
  };

  const hasActiveFilters =
    query.trim().length > 0 ||
    selectedCategories.length > 0 ||
    selectedSkills.length > 0 ||
    locationFilter.trim().length > 0 ||
    remoteOnly;

  const ranked = useMemo(() => {
    const q = query.trim().toLowerCase();
    const loc = locationFilter.trim().toLowerCase();

    const filtered = profiles
      .map((profile) => {
        const match = explainProfessionalMatch(profile, {
          skills: selectedSkills,
          categories: selectedCategories,
          preferRemote: remoteOnly,
          query,
        });
        return { profile, match };
      })
      .filter(({ profile }) => {
        if (remoteOnly && !profile.is_remote_available) return false;
        if (loc && !profile.location.toLowerCase().includes(loc)) return false;

        if (selectedCategories.length > 0) {
          const hasCat = selectedCategories.some((cat) =>
            profile.expertise_categories.some(
              (pc) => pc.toLowerCase() === cat.toLowerCase()
            )
          );
          if (!hasCat) return false;
        }

        if (selectedSkills.length > 0) {
          const hasSkill = selectedSkills.some((sk) =>
            profile.skills.some(
              (ps) => ps.name.toLowerCase() === sk.toLowerCase()
            )
          );
          if (!hasSkill) return false;
        }

        if (q) {
          const haystack = [
            profile.full_name,
            profile.headline,
            profile.bio,
            profile.location,
            ...profile.expertise_categories,
            ...profile.services_offered,
            ...profile.skills.map((s) => s.name),
          ]
            .join(" ")
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }

        return true;
      });

    filtered.sort((a, b) => {
      if (sortBy === "experience_desc") {
        return b.profile.years_experience - a.profile.years_experience;
      }
      if (sortBy === "name_asc") {
        return a.profile.full_name.localeCompare(b.profile.full_name);
      }
      if (sortBy === "availability") {
        const rank = { available: 0, limited: 1, unavailable: 2 };
        return (
          rank[a.profile.availability_status] -
          rank[b.profile.availability_status]
        );
      }
      return (
        b.match.score - a.match.score ||
        b.profile.years_experience - a.profile.years_experience
      );
    });

    return filtered;
  }, [profiles, query, selectedCategories, selectedSkills, locationFilter, remoteOnly, sortBy]);

  return (
    <div className="space-y-8">
      {/* Search and controls bar */}
      <div className="veyra-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#77839E]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, expertise, skill, or service..."
              aria-label="Search professionals"
              className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#080B16]/75 pr-4 pl-10 text-sm text-[#F5F7FF] placeholder:text-[#77839E] focus:border-[#54E5FF]/60 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <input
              type="text"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              placeholder="Location (e.g. London)"
              aria-label="Filter by location"
              className="h-11 w-full sm:w-44 rounded-xl border border-white/[0.12] bg-[#080B16]/75 px-3.5 text-sm text-[#F5F7FF] placeholder:text-[#77839E] focus:border-[#54E5FF]/60 focus:outline-none"
            />

            <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-white/[0.12] bg-[#080B16]/75 px-3.5 text-xs font-medium text-[#CBD5E1] hover:border-white/[0.24]">
              <input
                type="checkbox"
                checked={remoteOnly}
                onChange={(e) => setRemoteOnly(e.target.checked)}
                className="h-4 w-4 rounded border-white/20 bg-transparent accent-[#54E5FF]"
              />
              Remote only
            </label>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort professionals"
              className="h-11 rounded-xl border border-white/[0.12] bg-[#080B16] px-3.5 text-xs font-medium text-[#F5F7FF] focus:border-[#54E5FF]/60 focus:outline-none"
            >
              <option value="relevance">Sort: Best Match</option>
              <option value="experience_desc">Sort: Most Experienced</option>
              <option value="availability">Sort: Availability</option>
              <option value="name_asc">Sort: Name (A–Z)</option>
            </select>

            <Button
              variant="secondary"
              size="md"
              onClick={() => setShowFilters((v) => !v)}
              aria-expanded={showFilters}
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              Filters
              {selectedCategories.length + selectedSkills.length > 0 && (
                <span className="ml-0.5 rounded-full bg-[#54E5FF]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#9FEFFF]">
                  {selectedCategories.length + selectedSkills.length}
                </span>
              )}
            </Button>
          </div>
        </div>

        {/* Category chips */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#77839E] mr-1">
            Expertise
          </span>
          {EXPERTISE_CATEGORIES.map((category) => {
            const active = selectedCategories.includes(category);
            return (
              <button
                key={category}
                type="button"
                onClick={() => toggleCategory(category)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? "border-[#54E5FF]/55 bg-[#54E5FF]/15 text-[#CFF6FF]"
                    : "border-white/[0.1] bg-white/[0.03] text-[#A5AEC5] hover:border-white/[0.22] hover:text-[#F5F7FF]"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Expandable skill chips */}
        {showFilters && (
          <div className="border-t border-white/[0.08] pt-4">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#77839E]">
                Skills
              </span>
              {selectedSkills.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedSkills([])}
                  className="text-xs text-[#54E5FF] hover:underline cursor-pointer"
                >
                  Clear skills
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => {
                const active = selectedSkills.includes(skill.name);
                return (
                  <button
                    key={skill.id}
                    type="button"
                    onClick={() => toggleSkill(skill.name)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-all cursor-pointer ${
                      active
                        ? "border-[#8B5CF6]/60 bg-[#8B5CF6]/20 text-[#E9DDFF]"
                        : "border-white/[0.1] bg-white/[0.02] text-[#A5AEC5] hover:border-white/[0.22] hover:text-[#F5F7FF]"
                    }`}
                  >
                    {skill.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Results header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 text-sm text-[#A5AEC5]">
          <span>
            Showing{" "}
            <strong className="font-semibold text-[#F5F7FF]">
              {ranked.length}
            </strong>{" "}
            professional{ranked.length === 1 ? "" : "s"}
          </span>
          {isSample && <Badge variant="sample">Sample directory</Badge>}
          {hasActiveFilters && (
            <Badge variant="cyan">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Explainable matching active
            </Badge>
          )}
        </div>

        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={resetFilters}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Filters
          </Button>
        )}
      </div>

      {/* Grid or Empty State */}
      {ranked.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {ranked.map(({ profile, match }) => (
            <ProfessionalCard
              key={profile.id}
              profile={profile}
              match={match}
              showMatchBadge={hasActiveFilters}
            />
          ))}
        </div>
      ) : (
        <div className="veyra-card rounded-2xl px-6 py-16 text-center">
          <p className="font-display text-lg font-semibold text-[#F5F7FF]">
            No professionals match those filters
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#A5AEC5]">
            Try broadening your search keywords, clearing selected skills, or
            enabling remote results.
          </p>
          <Button
            variant="secondary"
            size="md"
            onClick={resetFilters}
            className="mt-6"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Clear All Filters
          </Button>
        </div>
      )}
    </div>
  );
}
