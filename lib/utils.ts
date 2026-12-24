import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "VY";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function safeExternalUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function computeProfileCompletion(profile: {
  full_name?: string | null;
  headline?: string | null;
  bio?: string | null;
  location?: string | null;
  avatar_url?: string | null;
  years_experience?: number | null;
  expertise_categories?: string[] | null;
  services_offered?: string[] | null;
  skills?: unknown[] | null;
  linkedin_url?: string | null;
  website_url?: string | null;
}): { percentage: number; missing: string[] } {
  const checks: Array<{ label: string; ok: boolean }> = [
    { label: "Full name", ok: Boolean(profile.full_name && profile.full_name.trim().length >= 2) },
    { label: "Professional headline", ok: Boolean(profile.headline && profile.headline.trim().length >= 6) },
    { label: "Bio summary", ok: Boolean(profile.bio && profile.bio.trim().length >= 30) },
    { label: "Location", ok: Boolean(profile.location && profile.location.trim().length >= 2) },
    { label: "Years of experience", ok: Boolean((profile.years_experience ?? 0) > 0) },
    { label: "Expertise categories", ok: Boolean(profile.expertise_categories && profile.expertise_categories.length > 0) },
    { label: "Skills", ok: Boolean(profile.skills && profile.skills.length >= 2) },
    { label: "Services offered", ok: Boolean(profile.services_offered && profile.services_offered.length > 0) },
    { label: "Profile image", ok: Boolean(profile.avatar_url) },
    { label: "Professional link", ok: Boolean(profile.linkedin_url || profile.website_url) },
  ];

  const completed = checks.filter((c) => c.ok).length;
  const percentage = Math.round((completed / checks.length) * 100);
  const missing = checks.filter((c) => !c.ok).map((c) => c.label);
  return { percentage, missing };
}
