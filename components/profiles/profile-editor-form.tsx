"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, ExternalLink, Upload } from "lucide-react";
import { updateProfileAction } from "@/lib/actions/profiles";
import { EXPERTISE_CATEGORIES } from "@/lib/demo/data";
import { Avatar } from "@/components/ui/avatar";
import { Button, buttonStyles } from "@/components/ui/button";
import type { ActionResult, ProfessionalProfile } from "@/types";

interface ProfileEditorFormProps {
  profile: ProfessionalProfile;
  demoMode: boolean;
}

export function ProfileEditorForm({ profile, demoMode }: ProfileEditorFormProps) {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(
    updateProfileAction,
    null
  );
  const [selectedFileLabel, setSelectedFileLabel] = useState<string>("");

  return (
    <form action={action} className="space-y-8">
      {state?.success && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            {state.message}
          </span>
          {!demoMode && (
            <Link
              href={`/professionals/${profile.id}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-100 underline"
            >
              View Public Profile
              <ExternalLink className="h-3 w-3" />
            </Link>
          )}
        </div>
      )}

      {state?.error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200"
        >
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      )}

      {/* Identity */}
      <section className="veyra-card rounded-2xl p-6 space-y-5">
        <h2 className="font-display text-lg font-semibold text-[#F5F7FF]">
          Identity &amp; Photo
        </h2>

        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <Avatar src={profile.avatar_url} name={profile.full_name || "Member"} size="xl" />
          <div className="space-y-2">
            <label
              htmlFor="avatar-upload"
              className={buttonStyles({ variant: "secondary", size: "sm", className: "cursor-pointer" })}
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Upload Portrait
            </label>
            <input
              id="avatar-upload"
              name="avatar"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={demoMode}
              onChange={(e) => {
                const f = e.target.files?.[0];
                setSelectedFileLabel(f ? f.name : "");
              }}
              className="sr-only"
            />
            <p className="text-xs text-[#77839E]">
              {selectedFileLabel
                ? `Selected: ${selectedFileLabel}`
                : "JPG, PNG, or WebP · Max 2 MB"}
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="full_name" className="block text-xs font-medium text-[#CBD5E1]">
              Full name
            </label>
            <input
              id="full_name"
              name="full_name"
              type="text"
              required
              defaultValue={profile.full_name}
              className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#080B16]/80 px-3.5 text-sm text-[#F5F7FF] focus:border-[#54E5FF]/60 focus:outline-none"
            />
            {state?.fieldErrors?.full_name && (
              <p className="text-xs text-rose-300">{state.fieldErrors.full_name[0]}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="years_experience" className="block text-xs font-medium text-[#CBD5E1]">
              Years of experience
            </label>
            <input
              id="years_experience"
              name="years_experience"
              type="number"
              min={0}
              max={80}
              defaultValue={profile.years_experience}
              className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#080B16]/80 px-3.5 text-sm text-[#F5F7FF] focus:border-[#54E5FF]/60 focus:outline-none"
            />
            <p className="text-[11px] text-[#77839E]">
              Students and new professionals are welcome — leave at 0 if just starting out.
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="headline" className="block text-xs font-medium text-[#CBD5E1]">
            Professional headline
          </label>
          <input
            id="headline"
            name="headline"
            type="text"
            required
            defaultValue={profile.headline}
            placeholder="e.g. Principal Systems Architect & Technical Advisor"
            className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#080B16]/80 px-3.5 text-sm text-[#F5F7FF] placeholder:text-[#77839E] focus:border-[#54E5FF]/60 focus:outline-none"
          />
          {state?.fieldErrors?.headline && (
            <p className="text-xs text-rose-300">{state.fieldErrors.headline[0]}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="bio" className="block text-xs font-medium text-[#CBD5E1]">
            Bio
          </label>
          <textarea
            id="bio"
            name="bio"
            rows={5}
            required
            defaultValue={profile.bio}
            placeholder="Summarize your background, domains you love working on, and how you help others..."
            className="w-full rounded-xl border border-white/[0.12] bg-[#080B16]/80 p-3.5 text-sm text-[#F5F7FF] placeholder:text-[#77839E] focus:border-[#54E5FF]/60 focus:outline-none"
          />
          {state?.fieldErrors?.bio && (
            <p className="text-xs text-rose-300">{state.fieldErrors.bio[0]}</p>
          )}
        </div>
      </section>

      {/* Location & Availability */}
      <section className="veyra-card rounded-2xl p-6 space-y-5">
        <h2 className="font-display text-lg font-semibold text-[#F5F7FF]">
          Location &amp; Availability
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="location" className="block text-xs font-medium text-[#CBD5E1]">
              Location
            </label>
            <input
              id="location"
              name="location"
              type="text"
              required
              defaultValue={profile.location}
              placeholder="San Francisco, CA"
              className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#080B16]/80 px-3.5 text-sm text-[#F5F7FF] placeholder:text-[#77839E] focus:border-[#54E5FF]/60 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="availability_status" className="block text-xs font-medium text-[#CBD5E1]">
              Availability status
            </label>
            <select
              id="availability_status"
              name="availability_status"
              defaultValue={profile.availability_status}
              className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#080B16] px-3.5 text-sm text-[#F5F7FF] focus:border-[#54E5FF]/60 focus:outline-none"
            >
              <option value="available">Available</option>
              <option value="limited">Limited availability</option>
              <option value="unavailable">Currently unavailable</option>
            </select>
          </div>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-[#CBD5E1]">
          <input
            type="checkbox"
            name="is_remote_available"
            defaultChecked={profile.is_remote_available}
            className="h-4 w-4 rounded accent-[#54E5FF]"
          />
          Available for remote collaborations
        </label>

        <div className="space-y-1.5">
          <label htmlFor="availability_note" className="block text-xs font-medium text-[#CBD5E1]">
            Availability note (optional)
          </label>
          <input
            id="availability_note"
            name="availability_note"
            type="text"
            defaultValue={profile.availability_note ?? ""}
            placeholder="e.g. Open for two advisory sessions per week"
            className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#080B16]/80 px-3.5 text-sm text-[#F5F7FF] placeholder:text-[#77839E] focus:border-[#54E5FF]/60 focus:outline-none"
          />
        </div>
      </section>

      {/* Expertise, Skills & Services */}
      <section className="veyra-card rounded-2xl p-6 space-y-5">
        <h2 className="font-display text-lg font-semibold text-[#F5F7FF]">
          Expertise, Skills &amp; Services
        </h2>

        <fieldset className="space-y-2.5">
          <legend className="text-xs font-medium text-[#CBD5E1]">
            Expertise categories (select up to 6)
          </legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {EXPERTISE_CATEGORIES.map((category) => (
              <label
                key={category}
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/[0.1] bg-[#080B16]/60 px-3 py-2 text-xs text-[#CBD5E1] hover:border-[#54E5FF]/35"
              >
                <input
                  type="checkbox"
                  name="expertise_categories"
                  value={category}
                  defaultChecked={profile.expertise_categories.includes(category)}
                  className="h-3.5 w-3.5 accent-[#54E5FF]"
                />
                {category}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="space-y-1.5">
          <label htmlFor="skills" className="block text-xs font-medium text-[#CBD5E1]">
            Skills (comma-separated)
          </label>
          <input
            id="skills"
            name="skills"
            type="text"
            defaultValue={profile.skills.map((s) => s.name).join(", ")}
            placeholder="Distributed Systems, AI Strategy, Board Governance"
            className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#080B16]/80 px-3.5 text-sm text-[#F5F7FF] placeholder:text-[#77839E] focus:border-[#54E5FF]/60 focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="services_offered" className="block text-xs font-medium text-[#CBD5E1]">
            Services offered (one per line or comma-separated)
          </label>
          <textarea
            id="services_offered"
            name="services_offered"
            rows={4}
            defaultValue={profile.services_offered.join("\n")}
            placeholder={"Architecture Review & Audit\nExecutive Mentorship\nTechnical Due Diligence"}
            className="w-full rounded-xl border border-white/[0.12] bg-[#080B16]/80 p-3.5 text-sm text-[#F5F7FF] placeholder:text-[#77839E] focus:border-[#54E5FF]/60 focus:outline-none"
          />
        </div>
      </section>

      {/* Links */}
      <section className="veyra-card rounded-2xl p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-[#F5F7FF]">
          Professional Links
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label htmlFor="linkedin_url" className="block text-xs font-medium text-[#CBD5E1]">
              LinkedIn URL
            </label>
            <input
              id="linkedin_url"
              name="linkedin_url"
              type="url"
              defaultValue={profile.linkedin_url ?? ""}
              placeholder="https://linkedin.com/in/..."
              className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#080B16]/80 px-3.5 text-xs text-[#F5F7FF] placeholder:text-[#77839E] focus:border-[#54E5FF]/60 focus:outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="website_url" className="block text-xs font-medium text-[#CBD5E1]">
              Website URL
            </label>
            <input
              id="website_url"
              name="website_url"
              type="url"
              defaultValue={profile.website_url ?? ""}
              placeholder="https://yourdomain.com"
              className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#080B16]/80 px-3.5 text-xs text-[#F5F7FF] placeholder:text-[#77839E] focus:border-[#54E5FF]/60 focus:outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="github_url" className="block text-xs font-medium text-[#CBD5E1]">
              GitHub URL
            </label>
            <input
              id="github_url"
              name="github_url"
              type="url"
              defaultValue={profile.github_url ?? ""}
              placeholder="https://github.com/..."
              className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#080B16]/80 px-3.5 text-xs text-[#F5F7FF] placeholder:text-[#77839E] focus:border-[#54E5FF]/60 focus:outline-none"
            />
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-[#77839E]">
          Verification badges can only be approved by a VEYRA administrator.
        </p>
        <Button type="submit" variant="primary" size="lg" disabled={pending || demoMode}>
          {pending ? "Saving Profile..." : "Save Profile"}
        </Button>
      </div>
    </form>
  );
}
