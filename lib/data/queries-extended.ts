import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { SAMPLE_OPPORTUNITIES } from "@/lib/demo/data";
import type {
  Conversation,
  Message,
  Opportunity,
  Review,
  VerificationRequest,
} from "@/types";

export async function getUserConversations(userId: string): Promise<Conversation[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data: convRows, error } = await supabase
    .from("conversations")
    .select(
      `
      id, participant_one, participant_two, created_at, updated_at,
      p1:profiles!conversations_participant_one_fkey ( id, full_name, avatar_url, headline, is_verified ),
      p2:profiles!conversations_participant_two_fkey ( id, full_name, avatar_url, headline, is_verified )
    `
    )
    .or(`participant_one.eq.${userId},participant_two.eq.${userId}`)
    .order("updated_at", { ascending: false });

  if (error || !convRows || convRows.length === 0) return [];

  const convIds = convRows.map((c) => c.id);
  const { data: msgRows } = await supabase
    .from("messages")
    .select("id, conversation_id, body, sender_id, created_at, read_at")
    .in("conversation_id", convIds)
    .order("created_at", { ascending: false });

  const allMsgs = (msgRows ?? []) as Message[];

  return convRows.map((row) => {
    const p1 = Array.isArray(row.p1) ? row.p1[0] : row.p1;
    const p2 = Array.isArray(row.p2) ? row.p2[0] : row.p2;
    const other = row.participant_one === userId ? p2 : p1;
    const threadMsgs = allMsgs.filter((m) => m.conversation_id === row.id);
    const unreadCount = threadMsgs.filter(
      (m) => m.sender_id !== userId && !m.read_at
    ).length;

    return {
      id: row.id,
      participant_one: row.participant_one,
      participant_two: row.participant_two,
      created_at: row.created_at,
      updated_at: row.updated_at,
      other_participant: other ?? undefined,
      last_message: threadMsgs[0] ?? null,
      unread_count: unreadCount,
    };
  });
}

export async function getConversationMessages(conversationId: string): Promise<Message[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("messages")
    .select("id, conversation_id, sender_id, body, read_at, created_at")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true });

  if (error || !data) return [];
  return data as Message[];
}

export async function getReviewsForProfile(profileId: string): Promise<{
  reviews: Review[];
  averageRating: number | null;
}> {
  if (!isSupabaseConfigured() || profileId.startsWith("sample-")) {
    return { reviews: [], averageRating: null };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { reviews: [], averageRating: null };

  const { data, error } = await supabase
    .from("reviews")
    .select(
      `
      id, booking_id, reviewer_id, reviewee_id, rating, comment, created_at,
      reviewer:profiles!reviews_reviewer_id_fkey ( id, full_name, avatar_url, headline )
    `
    )
    .eq("reviewee_id", profileId)
    .order("created_at", { ascending: false });

  if (error || !data || data.length === 0) {
    return { reviews: [], averageRating: null };
  }

  const reviews: Review[] = data.map((row) => ({
    id: row.id,
    booking_id: row.booking_id,
    reviewer_id: row.reviewer_id,
    reviewee_id: row.reviewee_id,
    rating: row.rating,
    comment: row.comment,
    created_at: row.created_at,
    reviewer: (Array.isArray(row.reviewer) ? row.reviewer[0] : row.reviewer) ?? undefined,
  }));

  const avg =
    reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

  return { reviews, averageRating: Math.round(avg * 10) / 10 };
}

export async function getMyReviewedBookingIds(userId: string): Promise<string[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("reviews")
    .select("booking_id")
    .eq("reviewer_id", userId);

  return (data ?? []).map((r) => r.booking_id);
}

export async function getMyVerificationRequests(
  userId: string
): Promise<VerificationRequest[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("verification_requests")
    .select("id, profile_id, evidence_url, notes, status, reviewed_by, reviewed_at, created_at")
    .eq("profile_id", userId)
    .order("created_at", { ascending: false });

  return (data ?? []) as VerificationRequest[];
}

export async function getAllVerificationRequestsForAdmin(): Promise<VerificationRequest[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("verification_requests")
    .select(
      `
      id, profile_id, evidence_url, notes, status, reviewed_by, reviewed_at, created_at,
      profile:profiles!verification_requests_profile_id_fkey (
        id, full_name, avatar_url, headline, years_experience, is_verified
      )
    `
    )
    .order("created_at", { ascending: false });

  if (error || !data) return [];

  return data.map((row) => ({
    id: row.id,
    profile_id: row.profile_id,
    evidence_url: row.evidence_url,
    notes: row.notes,
    status: row.status,
    reviewed_by: row.reviewed_by,
    reviewed_at: row.reviewed_at,
    created_at: row.created_at,
    profile: (Array.isArray(row.profile) ? row.profile[0] : row.profile) ?? undefined,
  })) as VerificationRequest[];
}

export async function getOpportunityById(
  id: string,
  viewerId?: string | null
): Promise<{ opportunity: Opportunity | null; isSample: boolean }> {
  if (id.startsWith("opp-sample-")) {
    const sample = SAMPLE_OPPORTUNITIES.find((o) => o.id === id) ?? null;
    return { opportunity: sample, isSample: true };
  }

  if (!isSupabaseConfigured()) {
    return { opportunity: null, isSample: true };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { opportunity: null, isSample: true };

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
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return { opportunity: null, isSample: false };

  const apps = Array.isArray(data.applications)
    ? (data.applications as Array<{ id: string; applicant_id: string; status: string }>)
    : [];
  const viewerApp = viewerId
    ? apps.find((a) => a.applicant_id === viewerId)
    : undefined;

  return {
    isSample: false,
    opportunity: {
      id: data.id,
      owner_id: data.owner_id,
      title: data.title,
      slug: data.slug,
      description: data.description,
      category: data.category,
      required_skills: Array.isArray(data.required_skills) ? data.required_skills : [],
      location: data.location,
      is_remote: Boolean(data.is_remote),
      compensation_range: data.compensation_range ?? null,
      engagement_type: data.engagement_type,
      status: data.status,
      is_sample: Boolean(data.is_sample),
      created_at: data.created_at,
      updated_at: data.updated_at,
      owner: (Array.isArray(data.owner) ? data.owner[0] : data.owner) ?? undefined,
      applications_count: apps.length,
      viewer_application_status:
        (viewerApp?.status as Opportunity["viewer_application_status"]) ?? null,
    },
  };
}

export async function getUserPostedOpportunities(userId: string): Promise<Opportunity[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("opportunities")
    .select("*, applications ( id )")
    .eq("owner_id", userId)
    .order("created_at", { ascending: false });

  if (error || !data) return [];

  return data.map((row) => ({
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
    applications_count: Array.isArray(row.applications) ? row.applications.length : 0,
  })) as Opportunity[];
}
