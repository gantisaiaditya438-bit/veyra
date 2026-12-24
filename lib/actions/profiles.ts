"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { profileSchema } from "@/lib/validation/schemas";
import { slugify } from "@/lib/utils";
import type { ActionResult } from "@/types";

function splitList(raw: FormDataEntryValue | null): string[] {
  if (!raw || typeof raw !== "string") return [];
  return Array.from(
    new Set(
      raw
        .split(/[,\n]/)
        .map((s) => s.trim())
        .filter((s) => s.length >= 2)
    )
  );
}

export async function updateProfileAction(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  if (!isSupabaseConfigured()) {
    return {
      success: false,
      error:
        "Supabase is not configured. Connect your Supabase project to save profile changes.",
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
    return { success: false, error: "Please log in to update your profile." };
  }

  const expertiseCategories = formData
    .getAll("expertise_categories")
    .map((v) => String(v).trim())
    .filter(Boolean);

  const parsed = profileSchema.safeParse({
    full_name: formData.get("full_name"),
    headline: formData.get("headline"),
    bio: formData.get("bio"),
    location: formData.get("location"),
    is_remote_available: formData.get("is_remote_available") === "on",
    years_experience: formData.get("years_experience"),
    expertise_categories: expertiseCategories,
    services_offered: splitList(formData.get("services_offered")),
    skills: splitList(formData.get("skills")),
    availability_status: formData.get("availability_status") ?? "available",
    availability_note: formData.get("availability_note") || null,
    linkedin_url: formData.get("linkedin_url") ?? "",
    website_url: formData.get("website_url") ?? "",
    github_url: formData.get("github_url") ?? "",
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Please check the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  // Handle optional avatar upload into user's private storage prefix
  let avatarUrl: string | undefined;
  const avatarFile = formData.get("avatar");
  if (avatarFile instanceof File && avatarFile.size > 0) {
    if (avatarFile.size > 2 * 1024 * 1024) {
      return {
        success: false,
        error: "Profile image must be smaller than 2 MB.",
      };
    }

    const allowedTypes = new Set([
      "image/jpeg",
      "image/png",
      "image/webp",
    ]);
    if (!allowedTypes.has(avatarFile.type)) {
      return {
        success: false,
        error: "Only JPG, PNG, or WebP images are supported.",
      };
    }

    const ext =
      avatarFile.type === "image/png"
        ? "png"
        : avatarFile.type === "image/webp"
        ? "webp"
        : "jpg";
    const path = `${user.id}/avatar-${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(path, avatarFile, {
        upsert: true,
        contentType: avatarFile.type,
      });

    if (uploadError) {
      return {
        success: false,
        error: `Image upload failed: ${uploadError.message}`,
      };
    }

    const { data: pub } = supabase.storage.from("avatars").getPublicUrl(path);
    avatarUrl = pub.publicUrl;
  }

  const updatePayload: Record<string, unknown> = {
    full_name: parsed.data.full_name,
    headline: parsed.data.headline,
    bio: parsed.data.bio,
    location: parsed.data.location,
    is_remote_available: parsed.data.is_remote_available,
    years_experience: parsed.data.years_experience,
    expertise_categories: parsed.data.expertise_categories,
    services_offered: parsed.data.services_offered,
    availability_status: parsed.data.availability_status,
    availability_note: parsed.data.availability_note ?? null,
    linkedin_url: parsed.data.linkedin_url,
    website_url: parsed.data.website_url,
    github_url: parsed.data.github_url,
  };

  if (avatarUrl) {
    updatePayload.avatar_url = avatarUrl;
  }

  const { error: profileError } = await supabase
    .from("profiles")
    .update(updatePayload)
    .eq("id", user.id);

  if (profileError) {
    return { success: false, error: profileError.message };
  }

  // Sync normalized skills taxonomy
  const desiredSkillSlugs = parsed.data.skills
    .map((name) => ({ name, slug: slugify(name) }))
    .filter((s) => s.slug.length >= 2);

  if (desiredSkillSlugs.length > 0) {
    await supabase.from("skills").upsert(
      desiredSkillSlugs.map((s) => ({
        name: s.name,
        slug: s.slug,
        category: parsed.data.expertise_categories[0] ?? "General",
      })),
      { onConflict: "slug", ignoreDuplicates: true }
    );

    const { data: skillRows } = await supabase
      .from("skills")
      .select("id, slug")
      .in(
        "slug",
        desiredSkillSlugs.map((s) => s.slug)
      );

    await supabase.from("profile_skills").delete().eq("profile_id", user.id);

    if (skillRows && skillRows.length > 0) {
      await supabase.from("profile_skills").insert(
        skillRows.map((row) => ({
          profile_id: user.id,
          skill_id: row.id,
          proficiency: 4,
        }))
      );
    }
  } else {
    await supabase.from("profile_skills").delete().eq("profile_id", user.id);
  }

  revalidatePath("/dashboard");
  revalidatePath("/discover");
  revalidatePath("/settings/profile");
  revalidatePath(`/professionals/${user.id}`);

  return {
    success: true,
    message: "Your profile has been updated.",
  };
}
