"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AlertCircle, MessageSquare, Send } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { markConversationReadAction, sendMessageAction } from "@/lib/actions/messages";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn, formatDateTime } from "@/lib/utils";
import type { ActionResult, Conversation, Message } from "@/types";

interface MessagesClientProps {
  currentUserId: string;
  conversations: Conversation[];
  activeConversationId: string | null;
  initialMessages: Message[];
  realtimeEnabled: boolean;
}

export function MessagesClient({
  currentUserId,
  conversations,
  activeConversationId,
  initialMessages,
  realtimeEnabled,
}: MessagesClientProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  const [state, formAction, pending] = useActionState<
    ActionResult<Message> | null,
    FormData
  >(async (prev, fd) => {
    const res = await sendMessageAction(prev, fd);
    if (res.success && res.data) {
      setMessages((current) =>
        current.some((m) => m.id === res.data!.id) ? current : [...current, res.data!]
      );
      setDraft("");
    }
    return res;
  }, null);

  // Mark unread incoming messages as read
  useEffect(() => {
    if (!activeConversationId) return;
    const hasUnread = initialMessages.some(
      (m) => m.sender_id !== currentUserId && !m.read_at
    );
    if (hasUnread) {
      void markConversationReadAction(activeConversationId);
    }
  }, [activeConversationId, currentUserId, initialMessages]);

  // Live Supabase Realtime subscription for the active thread
  useEffect(() => {
    if (!realtimeEnabled || !activeConversationId) return;

    let active = true;
    try {
      const supabase = createClient();
      const channel = supabase
        .channel(`veyra-messages-${activeConversationId}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "messages",
            filter: `conversation_id=eq.${activeConversationId}`,
          },
          (payload) => {
            if (!active) return;
            const incoming = payload.new as Message;
            setMessages((curr) =>
              curr.some((m) => m.id === incoming.id) ? curr : [...curr, incoming]
            );
            if (incoming.sender_id !== currentUserId) {
              void markConversationReadAction(activeConversationId);
            }
          }
        )
        .subscribe();

      return () => {
        active = false;
        void supabase.removeChannel(channel);
      };
    } catch {
      return undefined;
    }
  }, [activeConversationId, currentUserId, realtimeEnabled]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const activeConv = conversations.find((c) => c.id === activeConversationId);

  return (
    <div className="veyra-card grid min-h-[560px] overflow-hidden rounded-3xl lg:grid-cols-12">
      {/* Conversation list */}
      <aside className="border-b border-white/[0.08] lg:col-span-4 lg:border-b-0 lg:border-r">
        <div className="border-b border-white/[0.08] px-5 py-4">
          <h2 className="font-display text-sm font-semibold text-[#F5F7FF]">
            Conversations ({conversations.length})
          </h2>
        </div>

        {conversations.length === 0 ? (
          <div className="p-6 text-center space-y-3">
            <MessageSquare className="mx-auto h-7 w-7 text-[#77839E]" />
            <p className="text-xs text-[#A5AEC5]">
              No conversations yet. Visit any member profile to start a thread.
            </p>
            <Link
              href="/discover"
              className="inline-block text-xs font-semibold text-[#54E5FF] hover:underline"
            >
              Discover Professionals
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-white/[0.06] max-h-[520px] overflow-y-auto">
            {conversations.map((conv) => {
              const selected = conv.id === activeConversationId;
              const name = conv.other_participant?.full_name ?? "VEYRA Member";
              return (
                <li key={conv.id}>
                  <Link
                    href={`/messages?c=${conv.id}`}
                    className={cn(
                      "flex items-start gap-3 px-4 py-3.5 transition-colors",
                      selected
                        ? "bg-[#54E5FF]/10 border-l-2 border-[#54E5FF]"
                        : "hover:bg-white/[0.04] border-l-2 border-transparent"
                    )}
                  >
                    <Avatar
                      src={conv.other_participant?.avatar_url}
                      name={name}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-medium text-[#F5F7FF]">
                          {name}
                        </p>
                        {conv.unread_count > 0 && (
                          <Badge variant="cyan">{conv.unread_count}</Badge>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-[#A5AEC5]">
                        {conv.last_message?.body ?? "No messages yet"}
                      </p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </aside>

      {/* Active chat thread */}
      <section className="flex flex-col lg:col-span-8">
        {activeConv ? (
          <>
            <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] px-5 py-4">
              <div className="flex items-center gap-3 min-w-0">
                <Avatar
                  src={activeConv.other_participant?.avatar_url}
                  name={activeConv.other_participant?.full_name ?? "Member"}
                  size="sm"
                />
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-semibold text-[#F5F7FF]">
                    {activeConv.other_participant?.full_name ?? "VEYRA Member"}
                  </p>
                  <p className="truncate text-xs text-[#A5AEC5]">
                    {activeConv.other_participant?.headline ?? "Private conversation"}
                  </p>
                </div>
              </div>
              {activeConv.other_participant && (
                <Link
                  href={`/professionals/${activeConv.other_participant.id}`}
                  className="text-xs font-medium text-[#54E5FF] hover:underline shrink-0"
                >
                  View Profile
                </Link>
              )}
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto px-5 py-5 max-h-[420px]">
              {messages.length === 0 ? (
                <p className="py-12 text-center text-sm text-[#77839E]">
                  Send a message to begin your conversation.
                </p>
              ) : (
                messages.map((msg) => {
                  const mine = msg.sender_id === currentUserId;
                  return (
                    <div
                      key={msg.id}
                      className={cn(
                        "flex flex-col",
                        mine ? "items-end" : "items-start"
                      )}
                    >
                      <div
                        className={cn(
                          "max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap",
                          mine
                            ? "bg-[#54E5FF]/18 text-[#F5F7FF] border border-[#54E5FF]/30"
                            : "bg-white/[0.06] text-[#E2E8F0] border border-white/[0.1]"
                        )}
                      >
                        {msg.body}
                      </div>
                      <span className="mt-1 px-1 text-[10px] text-[#77839E]">
                        {formatDateTime(msg.created_at)}
                        {mine && msg.read_at ? " · Read" : ""}
                      </span>
                    </div>
                  );
                })
              )}
              <div ref={endRef} />
            </div>

            <form
              action={formAction}
              className="border-t border-white/[0.08] p-4 space-y-2"
            >
              <input
                type="hidden"
                name="conversation_id"
                value={activeConv.id}
              />
              {state?.error && (
                <p role="alert" className="flex items-center gap-1.5 text-xs text-rose-300">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {state.error}
                </p>
              )}
              <div className="flex items-center gap-2.5">
                <input
                  type="text"
                  name="body"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  required
                  maxLength={4000}
                  placeholder="Write a message..."
                  aria-label="Message body"
                  className="h-11 flex-1 rounded-xl border border-white/[0.12] bg-[#080B16]/80 px-4 text-sm text-[#F5F7FF] placeholder:text-[#77839E] focus:border-[#54E5FF]/60 focus:outline-none"
                />
                <Button type="submit" variant="primary" size="md" disabled={pending}>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Send</span>
                </Button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center p-10 text-center">
            <MessageSquare className="h-9 w-9 text-[#54E5FF]/60" />
            <p className="mt-4 font-display text-lg font-semibold text-[#F5F7FF]">
              Select a conversation
            </p>
            <p className="mt-1.5 max-w-sm text-sm text-[#A5AEC5]">
              Private 1:1 conversations are secured by Row Level Security so only
              participants can read or send messages.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
