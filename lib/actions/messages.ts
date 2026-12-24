"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { sendMessageSchema, startConversationSchema } from "@/lib/validation/schemas";
import type { ActionResult, Message } from "@/types";

export async function startConversationAction(
  recipientId: string
): Promise<ActionResult<{ id: string }>> {
  if (!isSupabaseConfigured()) {
    return {
      success: false,
      error: "Messaging requires a live Supabase connection.",
    };
  }

  const parsed = startConversationSchema.safeParse({ recipient_id: recipientId });
  if (!parsed.success) {
    return { success: false, error: "Invalid recipient." };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { success: false, error: "Database service unavailable." };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?next=/professionals/${recipientId}`);
  }

  if (user.id === parsed.data.recipient_id) {
    return { success: false, error: "You cannot message yourself." };
  }

  const [one, two] =
    user.id < parsed.data.recipient_id
      ? [user.id, parsed.data.recipient_id]
      : [parsed.data.recipient_id, user.id];

  const { data: existing } = await supabase
    .from("conversations")
    .select("id")
    .or(
      `and(participant_one.eq.${one},participant_two.eq.${two}),and(participant_one.eq.${two},participant_two.eq.${one})`
    )
    .maybeSingle();

  if (existing) {
    redirect(`/messages?c=${existing.id}`);
  }

  const { data: created, error } = await supabase
    .from("conversations")
    .insert({ participant_one: one, participant_two: two })
    .select("id")
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/messages");
  redirect(`/messages?c=${created.id}`);
}

export async function sendMessageAction(
  _prevState: ActionResult<Message> | null,
  formData: FormData
): Promise<ActionResult<Message>> {
  if (!isSupabaseConfigured()) {
    return {
      success: false,
      error: "Messaging is disabled in Demo Mode.",
    };
  }

  const parsed = sendMessageSchema.safeParse({
    conversation_id: formData.get("conversation_id"),
    body: formData.get("body"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.flatten().fieldErrors.body?.[0] ?? "Invalid message.",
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
    return { success: false, error: "Please log in to send messages." };
  }

  const { data: inserted, error } = await supabase
    .from("messages")
    .insert({
      conversation_id: parsed.data.conversation_id,
      sender_id: user.id,
      body: parsed.data.body,
    })
    .select("id, conversation_id, sender_id, body, read_at, created_at")
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/messages");
  return { success: true, data: inserted as Message };
}

export async function markConversationReadAction(conversationId: string): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = await createServerSupabaseClient();
  if (!supabase) return;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from("messages")
    .update({ read_at: new Date().toISOString() })
    .eq("conversation_id", conversationId)
    .neq("sender_id", user.id)
    .is("read_at", null);

  revalidatePath("/messages");
}
