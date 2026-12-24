"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  bookingRequestSchema,
  bookingStatusUpdateSchema,
} from "@/lib/validation/schemas";
import type { ActionResult } from "@/types";

export async function createBookingRequestAction(
  _prevState: ActionResult<{ id: string }> | null,
  formData: FormData
): Promise<ActionResult<{ id: string }>> {
  if (!isSupabaseConfigured()) {
    return {
      success: false,
      error:
        "Booking requests are disabled in Demo Mode. Connect Supabase credentials to submit real bookings.",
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
    return {
      success: false,
      error: "Please log in to request a session.",
    };
  }

  const rawProId = String(formData.get("professional_id") ?? "");
  if (rawProId.startsWith("sample-")) {
    return {
      success: false,
      error:
        "This is a clearly labeled sample profile. Booking requests can only be sent to real registered professionals.",
    };
  }

  const parsed = bookingRequestSchema.safeParse({
    professional_id: rawProId,
    scheduled_start: formData.get("scheduled_start"),
    duration_minutes: formData.get("duration_minutes"),
    topic: formData.get("topic"),
    message: formData.get("message"),
    idempotency_key: formData.get("idempotency_key"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Please check your booking details.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  if (parsed.data.professional_id === user.id) {
    return {
      success: false,
      error: "You cannot request a booking with yourself.",
    };
  }

  const startDate = new Date(parsed.data.scheduled_start);
  const endDate = new Date(
    startDate.getTime() + parsed.data.duration_minutes * 60 * 1000
  );

  // Prevent duplicate submission with idempotency key
  const { data: existingByKey } = await supabase
    .from("bookings")
    .select("id")
    .eq("idempotency_key", parsed.data.idempotency_key)
    .maybeSingle();

  if (existingByKey) {
    return {
      success: true,
      message: "Your booking request has already been received.",
      data: { id: existingByKey.id },
    };
  }

  // Server-side check for conflicting accepted bookings
  const { data: conflicts } = await supabase
    .from("bookings")
    .select("id")
    .eq("professional_id", parsed.data.professional_id)
    .eq("status", "accepted")
    .lt("scheduled_start", endDate.toISOString())
    .gt("scheduled_end", startDate.toISOString())
    .limit(1);

  if (conflicts && conflicts.length > 0) {
    return {
      success: false,
      error:
        "That time slot overlaps with an already accepted booking. Please pick another time.",
    };
  }

  // Check if requester already has a pending request for the exact same slot
  const { data: duplicatePending } = await supabase
    .from("bookings")
    .select("id")
    .eq("requester_id", user.id)
    .eq("professional_id", parsed.data.professional_id)
    .eq("status", "pending")
    .lt("scheduled_start", endDate.toISOString())
    .gt("scheduled_end", startDate.toISOString())
    .limit(1);

  if (duplicatePending && duplicatePending.length > 0) {
    return {
      success: false,
      error:
        "You already have a pending booking request overlapping this time slot.",
    };
  }

  const { data: created, error } = await supabase
    .from("bookings")
    .insert({
      requester_id: user.id,
      professional_id: parsed.data.professional_id,
      scheduled_start: startDate.toISOString(),
      scheduled_end: endDate.toISOString(),
      duration_minutes: parsed.data.duration_minutes,
      topic: parsed.data.topic,
      message: parsed.data.message,
      status: "pending",
      idempotency_key: parsed.data.idempotency_key,
    })
    .select("id")
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/bookings");
  revalidatePath("/dashboard");

  return {
    success: true,
    message:
      "Booking request submitted! Track status anytime in your Bookings workspace.",
    data: { id: created.id },
  };
}

export async function updateBookingStatusAction(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  if (!isSupabaseConfigured()) {
    return {
      success: false,
      error: "Supabase is not configured. Booking updates require a live database.",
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
    return { success: false, error: "Please log in to manage bookings." };
  }

  const parsed = bookingStatusUpdateSchema.safeParse({
    booking_id: formData.get("booking_id"),
    status: formData.get("status"),
    response_note: formData.get("response_note") || undefined,
  });

  if (!parsed.success) {
    return { success: false, error: "Invalid booking status update." };
  }

  const { data: booking, error: fetchError } = await supabase
    .from("bookings")
    .select("*")
    .eq("id", parsed.data.booking_id)
    .maybeSingle();

  if (fetchError || !booking) {
    return { success: false, error: "Booking not found or access denied." };
  }

  const isRequester = booking.requester_id === user.id;
  const isProfessional = booking.professional_id === user.id;

  if (!isRequester && !isProfessional) {
    return { success: false, error: "You are not a participant in this booking." };
  }

  const next = parsed.data.status;
  const current = booking.status;

  if (next === "accepted" || next === "declined") {
    if (!isProfessional || current !== "pending") {
      return {
        success: false,
        error: "Only the receiving professional can accept or decline a pending request.",
      };
    }
  } else if (next === "completed") {
    if (!isProfessional || current !== "accepted") {
      return {
        success: false,
        error: "Only accepted bookings can be marked completed by the professional.",
      };
    }
  } else if (next === "cancelled") {
    if (current !== "pending" && current !== "accepted") {
      return {
        success: false,
        error: "This booking can no longer be cancelled.",
      };
    }
  }

  // Overlap guard before accepting
  if (next === "accepted") {
    const { data: conflicts } = await supabase
      .from("bookings")
      .select("id")
      .eq("professional_id", booking.professional_id)
      .eq("status", "accepted")
      .neq("id", booking.id)
      .lt("scheduled_start", booking.scheduled_end)
      .gt("scheduled_end", booking.scheduled_start)
      .limit(1);

    if (conflicts && conflicts.length > 0) {
      return {
        success: false,
        error:
          "Cannot accept: you already have another accepted booking overlapping this slot.",
      };
    }
  }

  const { error: updateError } = await supabase
    .from("bookings")
    .update({
      status: next,
      response_note: parsed.data.response_note ?? booking.response_note,
    })
    .eq("id", booking.id);

  if (updateError) {
    return { success: false, error: updateError.message };
  }

  revalidatePath("/bookings");
  revalidatePath("/dashboard");

  return {
    success: true,
    message: `Booking marked as ${next}.`,
  };
}
