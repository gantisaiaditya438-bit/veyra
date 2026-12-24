import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  SAMPLE_OPPORTUNITIES,
  SAMPLE_PROFESSIONALS,
  SAMPLE_SKILLS,
} from "@/lib/demo/data";
import type {
  Booking,
  DataSourceStatus,
  Opportunity,
  OpportunityApplication,
  ProfessionalProfile,
  Skill,
} from "@/types";

export interface ViewerContext {
  demoMode: boolean;
  user: { id: string; email: string } | null;
  profile: ProfessionalProfile | null;
}

function mapProfileRow(row: Record<string, unknown>): ProfessionalProfile {
  const rawSkills = Array.isArray(row.profile_skills)
    ? (row.profile_skills as Array<{ skill?: Skill | Skill[] | null }>)
    : [];

  const skills: Skill[] = [];
  for (const entry of rawSkills) {
    if (!entry?.skill) continue;
    if (Array.isArray(entry.skill)) {
      skills.push(...entry.skill.filter(Boolean));
    } else {
      skills.push(entry.skill);
    }
  }

  return {
    id: String(row.id),
    full_name: String(row.full_name ?? ""),
    avatar_url: (row.avatar_url as string | null) ?? null,
    headline: String(row.headline ?? ""),
    bio: String(row.bio ?? ""),
    location: String(row.location ?? ""),
    is_remote_available: Boolean(row.is_remote_available ?? true),
    years_experience: Number(row.years_experience ?? 0),
    expertise_categories: Array.isArray(row.expertise_categories)
      ? (row.expertise_categories as string[])
      : [],
    services_offered: Array.isArray(row.services_offered)
      ? (row.services_offered as string[])
      : [],
    availability_status:
      (row.availability_status as ProfessionalProfile["availability_status"]) ??
      "available",
    availability_note: (row.availability_note as string | null) ?? null,
    linkedin_url: (row.linkedin_url as string | null) ?? null,
    website_url: (row.website_url as string | null) ?? null,
    github_url: (row.github_url as string | null) ?? null,
    role: row.role === "admin" ? "admin" : "member",
    is_verified: Boolean(row.is_verified),
    is_sample: Boolean(row.is_sample),
    skills,
    created_at: String(row.created_at ?? new Date().toISOString()),
    updated_at: String(row.updated_at ?? new Date().toISOString()),
  };
}

export async function getViewerContext(): Promise<ViewerContext> {
  if (!isSupabaseConfigured()) {
    return { demoMode: true, user: null, profile: null };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { demoMode: true, user: null, profile: null };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { demoMode: false, user: null, profile: null };
  }

  const { data: row } = await supabase
    .from("profiles")
    .select(
      "*, profile_skills ( skill:skills ( id, name, slug, category ) )"
    )
    .eq("id", user.id)
    .maybeSingle();

  return {
    demoMode: false,
    user: { id: user.id, email: user.email ?? "" },
    profile: row ? mapProfileRow(row as Record<string, unknown>) : null,
  };
}

export async function getSkills(): Promise<{
  skills: Skill[];
  status: DataSourceStatus;
  error?: string;
}> {
  if (!isSupabaseConfigured()) {
    return { skills: SAMPLE_SKILLS, status: "demo" };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { skills: [], status: "error", error: "Database client unavailable." };
  }

  const { data, error } = await supabase
    .from("skills")
    .select("id, name, slug, category")
    .order("name", { ascending: true });

  if (error) {
    return { skills: [], status: "error", error: error.message };
  }

  if (!data || data.length === 0) {
    return { skills: [], status: "empty" };
  }

  return { skills: data as Skill[], status: "live" };
}

export async function getProfessionals(): Promise<{
  profiles: ProfessionalProfile[];
  status: DataSourceStatus;
  isSample: boolean;
  error?: string;
}> {
  if (!isSupabaseConfigured()) {
    return { profiles: SAMPLE_PROFESSIONALS, status: "demo", isSample: true };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      profiles: [],
      status: "error",
      isSample: false,
      error: "Database client unavailable.",
    };
  }

  const { data, error } = await supabase
    .from("profiles")
    .select(
      "*, profile_skills ( skill:skills ( id, name, slug, category ) )"
    )
    .order("years_experience", { ascending: false });

  if (error) {
    return {
      profiles: [],
      status: "error",
      isSample: false,
      error: error.message,
    };
  }

  const profiles = (data ?? [])
    .map((r) => mapProfileRow(r as Record<string, unknown>))
    .filter((p) => p.full_name.trim().length > 0);

  if (profiles.length === 0) {
    return { profiles: [], status: "empty", isSample: false };
  }

  return { profiles, status: "live", isSample: false };
}

export async function getProfessionalById(id: string): Promise<{
  profile: ProfessionalProfile | null;
  isSample: boolean;
}> {
  if (id.startsWith("sample-")) {
    const sample = SAMPLE_PROFESSIONALS.find((p) => p.id === id) ?? null;
    return { profile: sample, isSample: true };
  }

  if (!isSupabaseConfigured()) {
    return { profile: null, isSample: true };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { profile: null, isSample: true };
  }

  const { data, error } = await supabase
    .from("profiles")
    .select(
      "*, profile_skills ( skill:skills ( id, name, slug, category ) )"
    )
    .eq("id", id)
    .maybeSingle();

  if (error || !data) {
    return { profile: null, isSample: false };
  }

  return {
    profile: mapProfileRow(data as Record<string, unknown>),
    isSample: false,
  };
}

export async function getOpportunities(viewerId?: string | null): Promise<{
  opportunities: Opportunity[];
  status: DataSourceStatus;
  isSample: boolean;
  error?: string;
}> {
  if (!isSupabaseConfigured()) {
    return {
      opportunities: SAMPLE_OPPORTUNITIES,
      status: "demo",
      isSample: true,
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      opportunities: [],
      status: "error",
      isSample: false,
      error: "Database client unavailable.",
    };
  }

  const { data, error } = await supabase
    .from("opportunities")
    .select(
      `
      *,
      owner:profiles!opportunities_owner_id_fkey (
        id, full_name, avatar_url, headline, is_verified
      ),
      applications ( id, applicant_id, status )
    `
    )
    .order("created_at", { ascending: false });

  if (error) {
    return {
      opportunities: [],
      status: "error",
      isSample: false,
      error: error.message,
    };
  }

  if (!data || data.length === 0) {
    return { opportunities: [], status: "empty", isSample: false };
  }

  const opportunities: Opportunity[] = data.map((row) => {
    const apps = Array.isArray(row.applications)
      ? (row.applications as Array<{ id: string; applicant_id: string; status: string }>)
      : [];
    const viewerApp = viewerId
      ? apps.find((a) => a.applicant_id === viewerId)
      : undefined;

    return {
      id: row.id,
      owner_id: row.owner_id,
      title: row.title,
      slug: row.slug,
      description: row.description,
      category: row.category,
      required_skills: Array.isArray(row.required_skills) ? row.required_skills : [],
      location: row.location,
      is_remote: Boolean(row.is_remote),
      compensation_range: row.compensation_range ?? null,
      engagement_type: row.engagement_type,
      status: row.status,
      is_sample: Boolean(row.is_sample),
      created_at: row.created_at,
      updated_at: row.updated_at,
      owner: (Array.isArray(row.owner) ? row.owner[0] : row.owner) ?? undefined,
      applications_count: apps.length,
      viewer_application_status:
        (viewerApp?.status as Opportunity["viewer_application_status"]) ?? null,
    };
  });

  return { opportunities, status: "live", isSample: false };
}

export async function getUserBookings(userId: string): Promise<{
  incoming: Booking[];
  outgoing: Booking[];
}> {
  if (!isSupabaseConfigured()) {
    return { incoming: [], outgoing: [] };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { incoming: [], outgoing: [] };

  const { data } = await supabase
    .from("bookings")
    .select(
      `
      *,
      requester:profiles!bookings_requester_id_fkey (
        id, full_name, avatar_url, headline, is_verified
      ),
      professional:profiles!bookings_professional_id_fkey (
        id, full_name, avatar_url, headline, is_verified, location
      )
    `
    )
    .or(`requester_id.eq.${userId},professional_id.eq.${userId}`)
    .order("scheduled_start", { ascending: true });

  const list = (data ?? []) as Booking[];
  return {
    incoming: list.filter((b) => b.professional_id === userId),
    outgoing: list.filter((b) => b.requester_id === userId),
  };
}

export async function getUserApplications(userId: string): Promise<{
  submitted: OpportunityApplication[];
  received: OpportunityApplication[];
}> {
  if (!isSupabaseConfigured()) {
    return { submitted: [], received: [] };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { submitted: [], received: [] };

  const { data: submittedData } = await supabase
    .from("applications")
    .select(
      `
      *,
      opportunity:opportunities (
        id, title, category, location, is_remote, status, owner_id
      )
    `
    )
    .eq("applicant_id", userId)
    .order("created_at", { ascending: false });

  const { data: ownedOpps } = await supabase
    .from("opportunities")
    .select("id")
    .eq("owner_id", userId);

  const ownedIds = (ownedOpps ?? []).map((o) => o.id);
  let receivedData: OpportunityApplication[] = [];

  if (ownedIds.length > 0) {
    const { data } = await supabase
      .from("applications")
      .select(
        `
        *,
        opportunity:opportunities (
          id, title, category, location, is_remote, status, owner_id
        ),
        applicant:profiles!applications_applicant_id_fkey (
          id, full_name, avatar_url, headline, years_experience, is_verified
        )
      `
      )
      .in("opportunity_id", ownedIds)
      .order("created_at", { ascending: false });
    receivedData = (data ?? []) as OpportunityApplication[];
  }

  return {
    submitted: (submittedData ?? []) as OpportunityApplication[],
    received: receivedData,
  };
}
