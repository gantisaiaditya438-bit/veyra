"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  applicationReviewSchema,
  applicationSchema,
  opportunitySchema,
  opportunityStatusSchema,
} from "@/lib/validation/schemas";
import { slugify } from "@/lib/utils";
import type { ActionResult } from "@/types";

export async function createOpportunityAction(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  if (!isSupabaseConfigured()) {
    return {
      success: false,
      error:
        "Posting opportunities requires Supabase configuration. Demo Mode is read-only.",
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
    return { success: false, error: "Please log in to post an opportunity." };
  }

  const rawSkills = String(formData.get("required_skills") ?? "");
  const requiredSkills = Array.from(
    new Set(
      rawSkills
        .split(/[,\n]/)
        .map((s) => s.trim())
        .filter((s) => s.length >= 2)
    )
  );

  const parsed = opportunitySchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    category: formData.get("category"),
    required_skills: requiredSkills,
    location: formData.get("location"),
    is_remote: formData.get("is_remote") === "on",
    compensation_range: formData.get("compensation_range") || null,
    engagement_type: formData.get("engagement_type"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Please check the opportunity details.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const slug = `${slugify(parsed.data.title).slice(0, 64)}-${Date.now()
    .toString(36)
    .slice(-5)}`;

  const { error } = await supabase.from("opportunities").insert({
    owner_id: user.id,
    title: parsed.data.title,
    slug,
    description: parsed.data.description,
    category: parsed.data.category,
    required_skills: parsed.data.required_skills,
    location: parsed.data.location,
    is_remote: parsed.data.is_remote,
    compensation_range: parsed.data.compensation_range ?? null,
    engagement_type: parsed.data.engagement_type,
    status: "open",
  });

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/opportunities");
  revalidatePath("/dashboard");

  return {
    success: true,
    message: "Opportunity published to the VEYRA marketplace.",
  };
}

export async function applyToOpportunityAction(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  if (!isSupabaseConfigured()) {
    return {
      success: false,
      error:
        "Applications are disabled in Demo Mode. Connect Supabase credentials to apply.",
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
    return { success: false, error: "Please log in to apply." };
  }

  const rawOppId = String(formData.get("opportunity_id") ?? "");
  if (rawOppId.startsWith("opp-sample-")) {
    return {
      success: false,
      error:
        "This is a sample opportunity shown for preview only. Applications require live opportunities.",
    };
  }

  const parsed = applicationSchema.safeParse({
    opportunity_id: rawOppId,
    cover_note: formData.get("cover_note"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Please check your application note.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { error } = await supabase.from("applications").insert({
    opportunity_id: parsed.data.opportunity_id,
    applicant_id: user.id,
    cover_note: parsed.data.cover_note,
    status: "submitted",
  });

  if (error) {
    if (error.code === "23505") {
      return {
        success: false,
        error: "You have already applied to this opportunity.",
      };
    }
    return { success: false, error: error.message };
  }

  revalidatePath("/opportunities");
  revalidatePath("/dashboard");

  return {
    success: true,
    message: "Application submitted successfully.",
  };
}

export async function reviewApplicationAction(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  if (!isSupabaseConfigured()) {
    return { success: false, error: "Supabase is not configured." };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { success: false, error: "Database service unavailable." };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Please log in to update applications." };
  }

  const parsed = applicationReviewSchema.safeParse({
    application_id: formData.get("application_id"),
    status: formData.get("status"),
    owner_note: formData.get("owner_note") || undefined,
  });

  if (!parsed.success) {
    return { success: false, error: "Invalid application update." };
  }

  const { data: app } = await supabase
    .from("applications")
    .select("id, applicant_id, opportunity:opportunities(owner_id)")
    .eq("id", parsed.data.application_id)
    .maybeSingle();

  if (!app) {
    return { success: false, error: "Application not found." };
  }

  const opp = Array.isArray(app.opportunity)
    ? app.opportunity[0]
    : app.opportunity;
  const isOwner = opp?.owner_id === user.id;
  const isApplicant = app.applicant_id === user.id;

  if (parsed.data.status === "withdrawn" && !isApplicant) {
    return { success: false, error: "Only the applicant can withdraw." };
  }

  if (parsed.data.status !== "withdrawn" && !isOwner) {
    return {
      success: false,
      error: "Only the opportunity owner can review applications.",
    };
  }

  const { error } = await supabase
    .from("applications")
    .update({
      status: parsed.data.status,
      owner_note: isOwner ? parsed.data.owner_note ?? null : undefined,
    })
    .eq("id", app.id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/dashboard");
  revalidatePath("/opportunities");

  return {
    success: true,
    message: `Application status updated to ${parsed.data.status}.`,
  };
}

export async function updateOpportunityStatusAction(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  if (!isSupabaseConfigured()) {
    return { success: false, error: "Supabase is not configured." };
  }

  const parsed = opportunityStatusSchema.safeParse({
    opportunity_id: formData.get("opportunity_id"),
    status: formData.get("status"),
  });

  if (!parsed.success) {
    return { success: false, error: "Invalid opportunity status." };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { success: false, error: "Database service unavailable." };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Please log in to manage opportunities." };
  }

  const { error } = await supabase
    .from("opportunities")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.opportunity_id)
    .eq("owner_id", user.id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/dashboard");
  revalidatePath("/opportunities");
  revalidatePath(`/opportunities/${parsed.data.opportunity_id}`);

  return {
    success: true,
    message: `Opportunity marked ${parsed.data.status}.`,
  };
}
