"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { AlertCircle, Briefcase, CheckCircle2, Plus, RotateCcw, Search, X } from "lucide-react";
import { OpportunityCard } from "@/components/opportunities/opportunity-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  applyToOpportunityAction,
  createOpportunityAction,
} from "@/lib/actions/opportunities";
import { EXPERTISE_CATEGORIES } from "@/lib/demo/data";
import type { ActionResult, DataSourceStatus, Opportunity } from "@/types";

interface OpportunitiesClientProps {
  opportunities: Opportunity[];
  initialCategory?: string;
  sourceStatus: DataSourceStatus;
  demoMode: boolean;
  isAuthenticated: boolean;
  viewerId: string | null;
}

function ApplyDrawerForm({
  opportunity,
  demoMode,
  isAuthenticated,
  onClose,
}: {
  opportunity: Opportunity;
  demoMode: boolean;
  isAuthenticated: boolean;
  onClose: () => void;
}) {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(
    applyToOpportunityAction,
    null
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-modal-title"
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div className="veyra-card w-full max-w-lg rounded-3xl p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <Badge variant="cyan">{opportunity.category}</Badge>
            <h2
              id="apply-modal-title"
              className="mt-2 font-display text-xl font-semibold text-[#F5F7FF]"
            >
              {opportunity.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[#A5AEC5] hover:bg-white/[0.08] hover:text-[#F5F7FF]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="text-sm leading-relaxed text-[#A5AEC5]">
          {opportunity.description}
        </p>

        {demoMode || opportunity.is_sample ? (
          <div className="rounded-xl border border-[#54E5FF]/25 bg-[#54E5FF]/[0.06] p-4 text-xs leading-relaxed text-[#CFF6FF]">
            This is a clearly labeled sample opportunity for preview purposes.
            Connect Supabase and log in to apply to live opportunities.
          </div>
        ) : !isAuthenticated ? (
          <div className="rounded-xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 p-4 text-xs text-[#E4D9FF]">
            Please log in to submit your application to the opportunity owner.
          </div>
        ) : state?.success ? (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {state.message}
          </div>
        ) : (
          <form action={action} className="space-y-4">
            <input type="hidden" name="opportunity_id" value={opportunity.id} />
            {state?.error && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                {state.error}
              </div>
            )}
            <div className="space-y-1.5">
              <label htmlFor="cover_note" className="block text-xs font-medium text-[#CBD5E1]">
                Why are you a strong fit?
              </label>
              <textarea
                id="cover_note"
                name="cover_note"
                rows={4}
                required
                minLength={15}
                placeholder="Highlight relevant experience, availability, and how you can help..."
                className="w-full rounded-xl border border-white/[0.12] bg-[#080B16]/80 p-3 text-sm text-[#F5F7FF] placeholder:text-[#77839E] focus:border-[#54E5FF]/60 focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2.5">
              <Button variant="ghost" size="md" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="md" disabled={pending}>
                {pending ? "Submitting..." : "Submit Application"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function PostOpportunityForm({
  demoMode,
  isAuthenticated,
  onClose,
}: {
  demoMode: boolean;
  isAuthenticated: boolean;
  onClose: () => void;
}) {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(
    createOpportunityAction,
    null
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="post-opp-title"
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm overflow-y-auto"
    >
      <div className="veyra-card my-auto w-full max-w-xl rounded-3xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h2
            id="post-opp-title"
            className="font-display text-xl font-semibold text-[#F5F7FF]"
          >
            Post an Opportunity
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[#A5AEC5] hover:bg-white/[0.08] hover:text-[#F5F7FF]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {demoMode ? (
          <div className="rounded-xl border border-[#54E5FF]/25 bg-[#54E5FF]/[0.06] p-4 text-xs leading-relaxed text-[#CFF6FF]">
            Posting live opportunities requires Supabase configuration in{" "}
            <code className="rounded bg-white/[0.1] px-1 py-0.5 font-mono">.env.local</code>.
          </div>
        ) : !isAuthenticated ? (
          <div className="rounded-xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 p-4 text-xs text-[#E4D9FF]">
            Please log in to publish an opportunity to the marketplace.
          </div>
        ) : state?.success ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {state.message}
            </div>
            <Button variant="secondary" size="md" onClick={onClose} className="w-full">
              Close
            </Button>
          </div>
        ) : (
          <form action={action} className="space-y-4">
            {state?.error && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                {state.error}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="opp-title" className="block text-xs font-medium text-[#CBD5E1]">
                Title
              </label>
              <input
                id="opp-title"
                name="title"
                type="text"
                required
                placeholder="e.g. Fractional CTO Advisory for CleanTech Pilot"
                className="h-10 w-full rounded-xl border border-white/[0.12] bg-[#080B16]/80 px-3.5 text-sm text-[#F5F7FF] focus:border-[#54E5FF]/60 focus:outline-none"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="opp-cat" className="block text-xs font-medium text-[#CBD5E1]">
                  Category
                </label>
                <select
                  id="opp-cat"
                  name="category"
                  defaultValue="Consulting"
                  className="h-10 w-full rounded-xl border border-white/[0.12] bg-[#080B16] px-3 text-sm text-[#F5F7FF]"
                >
                  {EXPERTISE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="opp-type" className="block text-xs font-medium text-[#CBD5E1]">
                  Engagement type
                </label>
                <select
                  id="opp-type"
                  name="engagement_type"
                  defaultValue="Advisory"
                  className="h-10 w-full rounded-xl border border-white/[0.12] bg-[#080B16] px-3 text-sm text-[#F5F7FF]"
                >
                  <option value="Advisory">Advisory</option>
                  <option value="Fractional">Fractional</option>
                  <option value="Project">Project</option>
                  <option value="Mentorship">Mentorship</option>
                  <option value="Board Role">Board Role</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="opp-desc" className="block text-xs font-medium text-[#CBD5E1]">
                Description
              </label>
              <textarea
                id="opp-desc"
                name="description"
                rows={4}
                required
                minLength={20}
                placeholder="Outline scope, goals, expected commitment, and ideal experience..."
                className="w-full rounded-xl border border-white/[0.12] bg-[#080B16]/80 p-3 text-sm text-[#F5F7FF] focus:border-[#54E5FF]/60 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="opp-skills" className="block text-xs font-medium text-[#CBD5E1]">
                Required skills (comma-separated)
              </label>
              <input
                id="opp-skills"
                name="required_skills"
                type="text"
                required
                placeholder="Cloud Architecture, Fundraising, Board Governance"
                className="h-10 w-full rounded-xl border border-white/[0.12] bg-[#080B16]/80 px-3.5 text-sm text-[#F5F7FF] focus:border-[#54E5FF]/60 focus:outline-none"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="opp-loc" className="block text-xs font-medium text-[#CBD5E1]">
                  Location
                </label>
                <input
                  id="opp-loc"
                  name="location"
                  type="text"
                  required
                  defaultValue="Remote"
                  className="h-10 w-full rounded-xl border border-white/[0.12] bg-[#080B16]/80 px-3.5 text-sm text-[#F5F7FF] focus:border-[#54E5FF]/60 focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="opp-comp" className="block text-xs font-medium text-[#CBD5E1]">
                  Compensation (optional)
                </label>
                <input
                  id="opp-comp"
                  name="compensation_range"
                  type="text"
                  placeholder="e.g. Monthly retainer / Equity"
                  className="h-10 w-full rounded-xl border border-white/[0.12] bg-[#080B16]/80 px-3.5 text-sm text-[#F5F7FF] focus:border-[#54E5FF]/60 focus:outline-none"
                />
              </div>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#CBD5E1]">
              <input
                type="checkbox"
                name="is_remote"
                defaultChecked
                className="h-4 w-4 rounded accent-[#54E5FF]"
              />
              Remote-friendly opportunity
            </label>

            <div className="flex justify-end gap-2.5 pt-2">
              <Button variant="ghost" size="md" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="md" disabled={pending}>
                {pending ? "Publishing..." : "Publish Opportunity"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export function OpportunitiesClient({
  opportunities,
  initialCategory = "",
  sourceStatus,
  demoMode,
  isAuthenticated,
  viewerId,
}: OpportunitiesClientProps) {
  const isSample = sourceStatus === "demo";
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [selectedOpp, setSelectedOpp] = useState<Opportunity | null>(null);
  const [showPostModal, setShowPostModal] = useState(false);

  const filtered = opportunities.filter((opp) => {
    if (remoteOnly && !opp.is_remote) return false;
    if (category && opp.category.toLowerCase() !== category.toLowerCase()) {
      return false;
    }
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      const text = [
        opp.title,
        opp.description,
        opp.category,
        opp.location,
        ...opp.required_skills,
      ]
        .join(" ")
        .toLowerCase();
      if (!text.includes(q)) return false;
    }
    return true;
  });

  return (
    <div className="space-y-8">
      <div className="veyra-card rounded-2xl p-4 sm:p-5 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#77839E]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search opportunities or required skills..."
            aria-label="Search opportunities"
            className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#080B16]/80 pr-4 pl-10 text-sm text-[#F5F7FF] placeholder:text-[#77839E] focus:border-[#54E5FF]/60 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
            className="h-11 rounded-xl border border-white/[0.12] bg-[#080B16] px-3.5 text-xs font-medium text-[#F5F7FF]"
          >
            <option value="">All Categories</option>
            {EXPERTISE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-white/[0.12] bg-[#080B16]/80 px-3.5 text-xs font-medium text-[#CBD5E1]">
            <input
              type="checkbox"
              checked={remoteOnly}
              onChange={(e) => setRemoteOnly(e.target.checked)}
              className="h-4 w-4 accent-[#54E5FF]"
            />
            Remote only
          </label>

          <Button variant="primary" size="md" onClick={() => setShowPostModal(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Post Opportunity
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#A5AEC5]">
        <div className="flex items-center gap-2">
          <span>
            Showing{" "}
            <strong className="font-semibold text-[#F5F7FF]">{filtered.length}</strong>{" "}
            open opportunit{filtered.length === 1 ? "y" : "ies"}
          </span>
          {isSample && <Badge variant="sample">Sample preview</Badge>}
        </div>
        {(query || category || remoteOnly) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setQuery("");
              setCategory("");
              setRemoteOnly(false);
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
        )}
      </div>

      {sourceStatus === "error" ? (
        <div
          role="alert"
          className="veyra-card rounded-2xl border border-rose-500/30 bg-rose-500/[0.06] p-10 text-center space-y-3"
        >
          <AlertCircle className="mx-auto h-8 w-8 text-rose-300" />
          <p className="font-display text-lg font-semibold text-[#F5F7FF]">
            Unable to load opportunities right now
          </p>
          <p className="mx-auto max-w-md text-sm text-[#CBD5E1]">
            A database error occurred while fetching live listings. Please refresh
            and try again shortly.
          </p>
        </div>
      ) : sourceStatus === "empty" ? (
        <div className="veyra-card rounded-2xl px-6 py-16 text-center space-y-4">
          <Briefcase className="mx-auto h-9 w-9 text-[#54E5FF]/70" />
          <p className="font-display text-xl font-semibold text-[#F5F7FF]">
            No live opportunities posted yet
          </p>
          <p className="mx-auto max-w-md text-sm text-[#A5AEC5]">
            Your live marketplace is connected and empty. Be the first member to
            publish an advisory, fractional, mentorship, or project brief.
          </p>
          <div className="pt-2">
            <Button variant="primary" size="md" onClick={() => setShowPostModal(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Post Opportunity
            </Button>
          </div>
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((opp) => {
            const isOwner = Boolean(viewerId && opp.owner_id === viewerId);
            return (
              <OpportunityCard
                key={opp.id}
                opportunity={opp}
                href={`/opportunities/${opp.id}`}
                actionSlot={
                  isOwner ? (
                    <Link
                      href={`/opportunities/${opp.id}`}
                      className="inline-flex items-center gap-1.5"
                    >
                      <Badge variant="violet">Manage</Badge>
                    </Link>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/opportunities/${opp.id}`}
                        className="text-xs font-medium text-[#A5AEC5] hover:text-[#F5F7FF]"
                      >
                        Details
                      </Link>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedOpp(opp)}
                      >
                        {opp.viewer_application_status ? "View Status" : "Apply"}
                      </Button>
                    </div>
                  )
                }
              />
            );
          })}
        </div>
      ) : (
        <div className="veyra-card rounded-2xl p-12 text-center">
          <p className="font-display text-lg font-semibold text-[#F5F7FF]">
            No opportunities match your filters
          </p>
          <p className="mt-2 text-sm text-[#A5AEC5]">
            Clear filters to see all available roles or post a new brief.
          </p>
        </div>
      )}

      {selectedOpp && (
        <ApplyDrawerForm
          opportunity={selectedOpp}
          demoMode={demoMode}
          isAuthenticated={isAuthenticated}
          onClose={() => setSelectedOpp(null)}
        />
      )}

      {showPostModal && (
        <PostOpportunityForm
          demoMode={demoMode}
          isAuthenticated={isAuthenticated}
          onClose={() => setShowPostModal(false)}
        />
      )}
    </div>
  );
}
