export type UserRole = "member" | "admin";

export type DataSourceStatus = "demo" | "live" | "empty" | "error";

export type ExpertiseCategory =
  | "Mentorship"
  | "Consulting"
  | "Projects"
  | "Business Connections"
  | "Finance & M&A"
  | "Engineering & AI"
  | "Product Strategy"
  | "Operations"
  | "Healthcare & Biotech"
  | "CleanTech";

export type AvailabilityStatus = "available" | "limited" | "unavailable";

export interface Skill {
  id: string;
  name: string;
  slug: string;
  category: string;
}

export interface ProfileSkill {
  skill_id: string;
  proficiency: number;
  skill?: Skill;
}

export interface ProfessionalProfile {
  id: string;
  full_name: string;
  avatar_url: string | null;
  headline: string;
  bio: string;
  location: string;
  is_remote_available: boolean;
  years_experience: number;
  expertise_categories: string[];
  services_offered: string[];
  availability_status: AvailabilityStatus;
  availability_note: string | null;
  linkedin_url: string | null;
  website_url: string | null;
  github_url: string | null;
  role: UserRole;
  is_verified: boolean;
  is_sample: boolean;
  skills: Skill[];
  created_at: string;
  updated_at: string;
}

export type BookingStatus =
  | "pending"
  | "accepted"
  | "declined"
  | "cancelled"
  | "completed";

export interface Booking {
  id: string;
  requester_id: string;
  professional_id: string;
  scheduled_start: string;
  scheduled_end: string;
  duration_minutes: number;
  topic: string;
  message: string;
  status: BookingStatus;
  response_note: string | null;
  idempotency_key: string | null;
  created_at: string;
  updated_at: string;
  requester?: Pick<
    ProfessionalProfile,
    "id" | "full_name" | "avatar_url" | "headline" | "is_verified"
  >;
  professional?: Pick<
    ProfessionalProfile,
    "id" | "full_name" | "avatar_url" | "headline" | "is_verified" | "location"
  >;
}

export type OpportunityStatus = "open" | "paused" | "closed";

export type EngagementType =
  | "Advisory"
  | "Fractional"
  | "Project"
  | "Mentorship"
  | "Board Role";

export interface Opportunity {
  id: string;
  owner_id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  required_skills: string[];
  location: string;
  is_remote: boolean;
  compensation_range: string | null;
  engagement_type: EngagementType;
  status: OpportunityStatus;
  is_sample: boolean;
  created_at: string;
  updated_at: string;
  owner?: Pick<
    ProfessionalProfile,
    "id" | "full_name" | "avatar_url" | "headline" | "is_verified"
  >;
  applications_count?: number;
  viewer_application_status?: ApplicationStatus | null;
}

export type ApplicationStatus =
  | "submitted"
  | "reviewing"
  | "shortlisted"
  | "accepted"
  | "declined"
  | "withdrawn";

export interface OpportunityApplication {
  id: string;
  opportunity_id: string;
  applicant_id: string;
  cover_note: string;
  status: ApplicationStatus;
  owner_note: string | null;
  created_at: string;
  updated_at: string;
  opportunity?: Pick<
    Opportunity,
    "id" | "title" | "category" | "location" | "is_remote" | "status" | "owner_id"
  >;
  applicant?: Pick<
    ProfessionalProfile,
    "id" | "full_name" | "avatar_url" | "headline" | "years_experience" | "is_verified" | "skills"
  >;
}

export interface MatchExplanation {
  score: number;
  matchedSkills: string[];
  matchedCategories: string[];
  reasons: string[];
}

export interface ActionResult<T = void> {
  success: boolean;
  message?: string;
  error?: string;
  fieldErrors?: Record<string, string[]>;
  data?: T;
}

export interface Conversation {
  id: string;
  participant_one: string;
  participant_two: string;
  created_at: string;
  updated_at: string;
  other_participant?: Pick<
    ProfessionalProfile,
    "id" | "full_name" | "avatar_url" | "headline" | "is_verified"
  >;
  last_message?: Pick<Message, "id" | "body" | "sender_id" | "created_at" | "read_at"> | null;
  unread_count: number;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  read_at: string | null;
  created_at: string;
}

export interface Review {
  id: string;
  booking_id: string;
  reviewer_id: string;
  reviewee_id: string;
  rating: number;
  comment: string;
  created_at: string;
  reviewer?: Pick<ProfessionalProfile, "id" | "full_name" | "avatar_url" | "headline">;
}

export interface VerificationRequest {
  id: string;
  profile_id: string;
  evidence_url: string | null;
  notes: string;
  status: "pending" | "approved" | "rejected";
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  profile?: Pick<
    ProfessionalProfile,
    "id" | "full_name" | "avatar_url" | "headline" | "years_experience" | "is_verified"
  >;
}
