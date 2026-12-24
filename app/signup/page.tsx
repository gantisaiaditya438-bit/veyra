import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Briefcase, MessageSquare, UserCheck } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { VeyraLogo } from "@/components/ui/veyra-logo";
import { SignupForm } from "@/components/auth/auth-forms";
import { getViewerContext } from "@/lib/data/queries";
import { getSupabaseConfig } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Create Account",
};

export default async function SignupPage() {
  const viewer = await getViewerContext();
  if (viewer.user) {
    redirect("/dashboard");
  }

  const config = getSupabaseConfig();

  return (
    <SiteShell hideFooter>
      <div className="relative flex min-h-[calc(100vh-4.5rem)] items-center justify-center px-4 py-12 sm:px-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-10 right-1/4 h-80 w-80 rounded-full bg-[#8B5CF6]/[0.11] blur-[130px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-10 left-1/4 h-80 w-80 rounded-full bg-[#54E5FF]/[0.08] blur-[130px]"
        />

        <div className="relative grid w-full max-w-4xl overflow-hidden rounded-3xl border border-white/[0.12] bg-[#0B1020]/70 backdrop-blur-xl lg:grid-cols-12 shadow-[0_30px_90px_-30px_rgba(0,0,0,0.9)]">
          {/* Left editorial column */}
          <div className="hidden lg:flex lg:col-span-5 flex-col justify-between border-r border-white/[0.08] bg-gradient-to-br from-[#14102E] via-[#0B1224] to-[#0F1730] p-8">
            <Link href="/" className="inline-block">
              <VeyraLogo />
            </Link>

            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C9B4FF]">
                Join the Network
              </p>
              <h2 className="font-display text-2xl font-semibold leading-snug text-[#F5F7FF]">
                Turn decades of expertise into meaningful impact.
              </h2>
              <ul className="space-y-3 pt-2 text-xs text-[#A5AEC5]">
                <li className="flex items-center gap-2.5">
                  <UserCheck className="h-4 w-4 text-[#54E5FF] shrink-0" />
                  Automatic PostgreSQL profile creation on signup
                </li>
                <li className="flex items-center gap-2.5">
                  <Briefcase className="h-4 w-4 text-[#8B5CF6] shrink-0" />
                  Post &amp; apply to advisory and project briefs
                </li>
                <li className="flex items-center gap-2.5">
                  <MessageSquare className="h-4 w-4 text-[#54E5FF] shrink-0" />
                  Direct messaging &amp; structured booking requests
                </li>
              </ul>
            </div>

            <p className="text-[11px] text-[#77839E]">Experience Never Retires.</p>
          </div>

          {/* Right form column */}
          <div className="lg:col-span-7 p-7 sm:p-10 space-y-6">
            <div className="space-y-2.5 text-center lg:text-left">
              <Link href="/" className="inline-block lg:hidden mb-2">
                <VeyraLogo />
              </Link>
              <h1 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#F5F7FF]">
                Create your VEYRA account
              </h1>
              <p className="text-sm text-[#A5AEC5]">
                Sign up with your email to build your professional profile.
              </p>
            </div>
            <SignupForm demoMode={viewer.demoMode} missingVars={config.missing} />
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
