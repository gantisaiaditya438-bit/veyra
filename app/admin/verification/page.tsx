import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ExternalLink, ShieldAlert, ShieldCheck } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { DashboardSidebar } from "@/components/dashboard/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { VerificationDecisionControls } from "@/components/admin/verification-decision-controls";
import { getViewerContext } from "@/lib/data/queries";
import { getAllVerificationRequestsForAdmin } from "@/lib/data/queries-extended";
import { formatShortDate, safeExternalUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Admin Verification Queue",
};

export default async function AdminVerificationPage() {
  const viewer = await getViewerContext();

  if (!viewer.demoMode && !viewer.user) {
    redirect("/login?next=/admin/verification");
  }

  const isAdmin = viewer.profile?.role === "admin";
  const requests = isAdmin ? await getAllVerificationRequestsForAdmin() : [];

  return (
    <SiteShell hideFooter>
      <div className="flex min-h-[calc(100vh-4.5rem)] flex-col lg:flex-row">
        <DashboardSidebar isAuthenticated={Boolean(viewer.user)} isAdmin={isAdmin} />

        <div className="flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10 max-w-4xl space-y-6">
          <div className="space-y-2">
            <Badge variant="violet">Administration</Badge>
            <h1 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#F5F7FF] sm:text-3xl">
              Verification Requests
            </h1>
            <p className="text-sm text-[#A5AEC5]">
              Approving a request triggers PostgreSQL verification sync on the
              member&apos;s profile.
            </p>
          </div>

          {!isAdmin ? (
            <div className="veyra-card rounded-2xl p-8 space-y-3">
              <div className="flex items-center gap-2.5 text-amber-300">
                <ShieldAlert className="h-5 w-5" />
                <h2 className="font-display text-lg font-semibold text-[#F5F7FF]">
                  Administrator access required
                </h2>
              </div>
              <p className="text-sm text-[#A5AEC5]">
                Only accounts with <code className="font-mono text-xs">role = &apos;admin&apos;</code>{" "}
                can review verification submissions. Regular users cannot promote
                themselves or approve badges.
              </p>
            </div>
          ) : requests.length === 0 ? (
            <div className="veyra-card rounded-2xl p-8 flex items-center gap-3 text-sm text-[#A5AEC5]">
              <ShieldCheck className="h-5 w-5 text-[#54E5FF]" />
              No verification requests submitted yet.
            </div>
          ) : (
            <div className="space-y-4">
              {requests.map((req) => {
                const evidence = safeExternalUrl(req.evidence_url);
                return (
                  <article key={req.id} className="veyra-card rounded-2xl p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <Avatar
                          src={req.profile?.avatar_url}
                          name={req.profile?.full_name ?? "Member"}
                          size="sm"
                        />
                        <div>
                          <Link
                            href={`/professionals/${req.profile_id}`}
                            className="font-display text-base font-semibold text-[#F5F7FF] hover:text-[#54E5FF]"
                          >
                            {req.profile?.full_name ?? "Member"}
                          </Link>
                          <p className="text-xs text-[#A5AEC5]">
                            {req.profile?.headline} · Submitted{" "}
                            {formatShortDate(req.created_at)}
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant={
                          req.status === "approved"
                            ? "emerald"
                            : req.status === "rejected"
                            ? "rose"
                            : "amber"
                        }
                      >
                        {req.status}
                      </Badge>
                    </div>

                    <p className="mt-3 rounded-xl bg-[#080B16]/60 p-3 text-sm text-[#CBD5E1]">
                      {req.notes}
                    </p>

                    {evidence && (
                      <a
                        href={evidence}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#54E5FF] hover:underline"
                      >
                        Open supporting evidence
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}

                    <VerificationDecisionControls
                      requestId={req.id}
                      currentStatus={req.status}
                    />
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </SiteShell>
  );
}
