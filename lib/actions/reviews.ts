"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  reviewSchema,
  verificationDecisionSchema,
  verificationRequestSchema,
} from "@/lib/validation/schemas";
import type { ActionResult } from "@/types";

export async function submitReviewAction(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  if (!isSupabaseConfigured()) {
    return { success: false, error: "Reviews require a live Supabase database." };
  }

  const parsed = reviewSchema.safeParse({
    booking_id: formData.get("booking_id"),
    reviewee_id: formData.get("reviewee_id"),
    rating: formData.get("rating"),
    comment: formData.get("comment") ?? "",
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Please select a rating between 1 and 5 stars.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { success: false, error: "Database service unavailable." };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Please log in to leave a review." };
  }

  const { error } = await supabase.from("reviews").insert({
    booking_id: parsed.data.booking_id,
    reviewer_id: user.id,
    reviewee_id: parsed.data.reviewee_id,
    rating: parsed.data.rating,
    comment: parsed.data.comment,
  });

  if (error) {
    if (error.code === "23505") {
      return {
        success: false,
        error: "You have already submitted a review for this booking.",
      };
    }
    return { success: false, error: error.message };
  }

  revalidatePath("/bookings");
  revalidatePath(`/professionals/${parsed.data.reviewee_id}`);

  return {
    success: true,
    message: "Thank you — your review has been published.",
  };
}

export async function submitVerificationRequestAction(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  if (!isSupabaseConfigured()) {
    return {
      success: false,
      error: "Verification requests require a live Supabase database.",
    };
  }

  const parsed = verificationRequestSchema.safeParse({
    evidence_url: formData.get("evidence_url") ?? "",
    notes: formData.get("notes"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Please review your verification submission.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { success: false, error: "Database service unavailable." };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Please log in to request verification." };
  }

  const { error } = await supabase.from("verification_requests").insert({
    profile_id: user.id,
    evidence_url: parsed.data.evidence_url,
    notes: parsed.data.notes,
    status: "pending",
  });

  if (error) {
    if (error.code === "23505") {
      return {
        success: false,
        error: "You already have a pending verification request under review.",
      };
    }
    return { success: false, error: error.message };
  }

  revalidatePath("/settings/profile");
  revalidatePath("/admin/verification");

  return {
    success: true,
    message:
      "Verification request submitted. An administrator will review your credentials.",
  };
}

export async function decideVerificationRequestAction(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  if (!isSupabaseConfigured()) {
    return { success: false, error: "Supabase is not configured." };
  }

  const parsed = verificationDecisionSchema.safeParse({
    request_id: formData.get("request_id"),
    status: formData.get("status"),
  });

  if (!parsed.success) {
    return { success: false, error: "Invalid verification decision." };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { success: false, error: "Database service unavailable." };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Unauthorized." };
  }

  const { data: me } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (me?.role !== "admin") {
    return {
      success: false,
      error: "Only authorized administrators can review verification requests.",
    };
  }

  const { error } = await supabase
    .from("verification_requests")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.request_id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/admin/verification");
  revalidatePath("/discover");

  return {
    success: true,
    message: `Verification request marked ${parsed.data.status}.`,
  };
}
