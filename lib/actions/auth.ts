"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getSiteUrl, getSupabaseConfig } from "@/lib/supabase/config";
import {
  resetPasswordSchema,
  signInSchema,
  signUpSchema,
  updatePasswordSchema,
} from "@/lib/validation/schemas";
import type { ActionResult } from "@/types";

function formatAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "Incorrect email or password. Please double-check your credentials or reset your password.";
  }
  if (lower.includes("email not confirmed")) {
    return "Please verify your email address first. Check your inbox (and spam folder) for the confirmation link.";
  }
  if (lower.includes("user already registered")) {
    return "An account with this email already exists. Please log in instead.";
  }
  if (lower.includes("rate limit")) {
    return "Too many attempts. Please wait a minute and try again.";
  }
  return message;
}

export async function signInAction(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const config = getSupabaseConfig();
  if (!config.configured) {
    return {
      success: false,
      error: `Authentication is not configured yet. Missing in .env.local: ${config.missing.join(
        ", "
      )}.`,
    };
  }

  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Please correct the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { success: false, error: "Authentication service unavailable." };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return { success: false, error: formatAuthError(error.message) };
  }

  // Defensive check: ensure a matching profile row exists even if user was
  // created before the trigger migration was executed.
  if (data.user) {
    const { data: existingProfile } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", data.user.id)
      .maybeSingle();

    if (!existingProfile) {
      const fullName =
        typeof data.user.user_metadata?.full_name === "string" &&
        data.user.user_metadata.full_name.trim()
          ? data.user.user_metadata.full_name.trim()
          : (data.user.email ?? "Member").split("@")[0];

      await supabase.from("profiles").insert({
        id: data.user.id,
        full_name: fullName,
        headline: "",
      });
    }
  }

  const nextPathRaw = String(formData.get("next") ?? "/dashboard");
  const nextPath =
    nextPathRaw.startsWith("/") && !nextPathRaw.startsWith("//")
      ? nextPathRaw
      : "/dashboard";

  revalidatePath("/", "layout");
  redirect(nextPath);
}

export async function signUpAction(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const config = getSupabaseConfig();
  if (!config.configured) {
    return {
      success: false,
      error: `Account creation is not configured yet. Missing in .env.local: ${config.missing.join(
        ", "
      )}.`,
    };
  }

  const parsed = signUpSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Please review your registration details.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { success: false, error: "Authentication service unavailable." };
  }

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        full_name: parsed.data.fullName,
      },
      emailRedirectTo: `${getSiteUrl()}/auth/callback?next=/settings/profile`,
    },
  });

  if (error) {
    return { success: false, error: formatAuthError(error.message) };
  }

  // Supabase returns an empty identities array when email confirmations are on
  // and the email is already registered (to avoid leaking account status).
  if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    return {
      success: false,
      error: "An account with this email may already exist. Try logging in or resetting your password.",
    };
  }

  if (data.session && data.user) {
    await supabase.from("profiles").upsert(
      {
        id: data.user.id,
        full_name: parsed.data.fullName,
      },
      { onConflict: "id", ignoreDuplicates: true }
    );
    revalidatePath("/", "layout");
    redirect("/settings/profile");
  }

  return {
    success: true,
    message:
      "Account created! Check your email inbox (and spam folder) to verify your address before logging in.",
  };
}

export async function signOutAction(): Promise<void> {
  if (getSupabaseConfig().configured) {
    const supabase = await createServerSupabaseClient();
    await supabase?.auth.signOut();
  }
  revalidatePath("/", "layout");
  redirect("/");
}

export async function resetPasswordAction(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const config = getSupabaseConfig();
  if (!config.configured) {
    return {
      success: false,
      error: `Password reset requires Supabase credentials. Missing: ${config.missing.join(
        ", "
      )}.`,
    };
  }

  const parsed = resetPasswordSchema.safeParse({
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Please enter a valid email address.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { success: false, error: "Authentication service unavailable." };
  }

  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${getSiteUrl()}/auth/callback?next=/update-password`,
  });

  if (error) {
    return { success: false, error: formatAuthError(error.message) };
  }

  return {
    success: true,
    message:
      "If an account exists for that email, a password reset link has been sent. Open the link in your inbox to set a new password.",
  };
}

export async function updatePasswordAction(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const config = getSupabaseConfig();
  if (!config.configured) {
    return {
      success: false,
      error: `Supabase is not configured. Missing: ${config.missing.join(", ")}.`,
    };
  }

  const parsed = updatePasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Please fix the errors below.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { success: false, error: "Authentication service unavailable." };
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return { success: false, error: formatAuthError(error.message) };
  }

  return {
    success: true,
    message: "Your password has been updated. You can continue to your dashboard.",
  };
}
