import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { MessageSquare } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { DashboardSidebar } from "@/components/dashboard/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { MessagesClient } from "@/components/messages/messages-client";
import { getViewerContext } from "@/lib/data/queries";
import {
  getConversationMessages,
  getUserConversations,
} from "@/lib/data/queries-extended";

export const metadata: Metadata = {
  title: "Messages",
};

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ c?: string }>;
}) {
  const viewer = await getViewerContext();
  if (!viewer.demoMode && !viewer.user) {
    redirect("/login?next=/messages");
  }

  const params = await searchParams;
  const conversations = viewer.user
    ? await getUserConversations(viewer.user.id)
    : [];

  const activeConvId =
    params.c && conversations.some((c) => c.id === params.c)
      ? params.c
      : conversations[0]?.id ?? null;

  const initialMessages =
    viewer.user && activeConvId
      ? await getConversationMessages(activeConvId)
      : [];

  return (
    <SiteShell hideFooter>
      <div className="flex min-h-[calc(100vh-4.5rem)] flex-col lg:flex-row">
        <DashboardSidebar
          isAuthenticated={Boolean(viewer.user)}
          isAdmin={viewer.profile?.role === "admin"}
        />

        <div className="flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10 max-w-6xl space-y-6">
          <div className="space-y-2">
            <Badge variant={viewer.demoMode ? "sample" : "cyan"}>
              {viewer.demoMode ? "Demo Mode" : "Private Messaging"}
            </Badge>
            <h1 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#F5F7FF] sm:text-3xl">
              Messages
            </h1>
            <p className="text-sm text-[#A5AEC5]">
              One-to-one conversations with real-time delivery, unread tracking, and
              participant-only database access.
            </p>
          </div>

          {viewer.demoMode ? (
            <div className="veyra-card rounded-2xl p-8 space-y-4">
              <div className="flex items-center gap-3 text-[#F5F7FF]">
                <MessageSquare className="h-5 w-5 text-[#54E5FF]" />
                <h2 className="font-display text-lg font-semibold">
                  Messaging requires Supabase
                </h2>
              </div>
              <p className="text-sm leading-relaxed text-[#A5AEC5]">
                Private messages are backed by PostgreSQL RLS and Supabase Realtime.
                Connect your Supabase credentials and run migrations{" "}
                <code className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-xs">
                  0001
                </code>{" "}
                &amp;{" "}
                <code className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-xs">
                  0002
                </code>{" "}
                to enable live messaging.
              </p>
              <Link
                href="/discover"
                className={buttonStyles({ variant: "secondary", size: "md" })}
              >
                Explore Directory
              </Link>
            </div>
          ) : (
            <MessagesClient
              key={activeConvId ?? "none"}
              currentUserId={viewer.user!.id}
              conversations={conversations}
              activeConversationId={activeConvId}
              initialMessages={initialMessages}
              realtimeEnabled={!viewer.demoMode}
            />
          )}
        </div>
      </div>
    </SiteShell>
  );
}
