import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v && v.length > 0 ? v : null))
  .refine(
    (v) => {
      if (!v) return true;
      try {
        const parsed = new URL(v);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "Please enter a valid http:// or https:// URL." }
  );

export const signInSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const signUpSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(100, "Full name is too long."),
  email: z.string().trim().email("Please enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password is too long."),
});

export const resetPasswordSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
});

export const updatePasswordSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const profileSchema = z.object({
  full_name: z.string().trim().min(2, "Full name is required.").max(100),
  headline: z.string().trim().min(4, "Add a concise headline.").max(140),
  bio: z.string().trim().min(20, "Bio should be at least 20 characters.").max(3000),
  location: z.string().trim().min(2, "Location is required.").max(120),
  is_remote_available: z.boolean().default(true),
  years_experience: z.coerce
    .number()
    .int()
    .min(0, "Experience cannot be negative.")
    .max(80, "Please enter a realistic value."),
  expertise_categories: z.array(z.string().trim().min(2).max(50)).max(6),
  services_offered: z.array(z.string().trim().min(2).max(100)).max(10),
  skills: z.array(z.string().trim().min(2).max(60)).max(20),
  availability_status: z.enum(["available", "limited", "unavailable"]),
  availability_note: z.string().trim().max(240).optional().nullable(),
  linkedin_url: optionalUrl,
  website_url: optionalUrl,
  github_url: optionalUrl,
});

export const bookingRequestSchema = z.object({
  professional_id: z.string().uuid("Invalid professional identifier."),
  scheduled_start: z.string().refine((val) => {
    const d = new Date(val);
    return !Number.isNaN(d.getTime()) && d.getTime() > Date.now() + 15 * 60 * 1000;
  }, "Please select a date and time at least 15 minutes in the future."),
  duration_minutes: z.coerce
    .number()
    .int()
    .refine((v) => [30, 45, 60, 90, 120].includes(v), "Invalid session duration."),
  topic: z.string().trim().min(3, "Topic must be at least 3 characters.").max(140),
  message: z
    .string()
    .trim()
    .min(10, "Please share a short message (at least 10 characters).")
    .max(2000),
  idempotency_key: z.string().trim().min(8).max(120),
});

export const bookingStatusUpdateSchema = z.object({
  booking_id: z.string().uuid("Invalid booking identifier."),
  status: z.enum(["accepted", "declined", "cancelled", "completed"]),
  response_note: z.string().trim().max(500).optional(),
});

export const opportunitySchema = z.object({
  title: z.string().trim().min(4, "Title must be at least 4 characters.").max(160),
  description: z
    .string()
    .trim()
    .min(20, "Description must be at least 20 characters.")
    .max(5000),
  category: z.string().trim().min(2, "Category is required.").max(60),
  required_skills: z.array(z.string().trim().min(2).max(60)).min(1, "Add at least one required skill.").max(15),
  location: z.string().trim().min(2, "Location is required.").max(120),
  is_remote: z.boolean().default(true),
  compensation_range: z.string().trim().max(120).optional().nullable(),
  engagement_type: z.enum(["Advisory", "Fractional", "Project", "Mentorship", "Board Role"]),
});

export const applicationSchema = z.object({
  opportunity_id: z.string().uuid("Invalid opportunity identifier."),
  cover_note: z
    .string()
    .trim()
    .min(15, "Please include a brief note (at least 15 characters).")
    .max(3000),
});

export const applicationReviewSchema = z.object({
  application_id: z.string().uuid("Invalid application identifier."),
  status: z.enum(["reviewing", "shortlisted", "accepted", "declined", "withdrawn"]),
  owner_note: z.string().trim().max(500).optional(),
});

export const opportunityStatusSchema = z.object({
  opportunity_id: z.string().uuid("Invalid opportunity identifier."),
  status: z.enum(["open", "paused", "closed"]),
});

export const startConversationSchema = z.object({
  recipient_id: z.string().uuid("Invalid recipient identifier."),
});

export const sendMessageSchema = z.object({
  conversation_id: z.string().uuid("Invalid conversation identifier."),
  body: z
    .string()
    .trim()
    .min(1, "Message cannot be empty.")
    .max(4000, "Message is too long."),
});

export const reviewSchema = z.object({
  booking_id: z.string().uuid("Invalid booking identifier."),
  reviewee_id: z.string().uuid("Invalid recipient identifier."),
  rating: z.coerce.number().int().min(1, "Select at least 1 star.").max(5),
  comment: z
    .string()
    .trim()
    .max(2000, "Review comment is too long.")
    .optional()
    .default(""),
});

export const verificationRequestSchema = z.object({
  evidence_url: optionalUrl,
  notes: z
    .string()
    .trim()
    .min(10, "Please briefly explain your credentials or background.")
    .max(1500),
});

export const verificationDecisionSchema = z.object({
  request_id: z.string().uuid("Invalid request identifier."),
  status: z.enum(["approved", "rejected"]),
});
