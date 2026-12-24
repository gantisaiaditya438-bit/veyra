import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldCheck, Sparkles, CalendarClock } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { VeyraLogo } from "@/components/ui/veyra-logo";
import { LoginForm } from "@/components/auth/auth-forms";
import { getViewerContext } from "@/lib/data/queries";
import { getSupabaseConfig } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Log In",
};

const ERROR_MESSAGES: Record<string, string> = {
  auth_callback_failed:
    "Your verification or reset link could not be validated. It may have expired — please request a new link or try logging in.",
  supabase_not_configured:
    "Supabase credentials are missing from .env.local. Add them and restart the dev server.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const viewer = await getViewerContext();
  if (viewer.user) {
    redirect("/dashboard");
  }

  const params = await searchParams;
  const nextPath =
    params.next && params.next.startsWith("/") && !params.next.startsWith("//")
      ? params.next
      : "/dashboard";
  const bannerError = params.error
    ? ERROR_MESSAGES[params.error] ?? "Unable to complete sign-in. Please try again."
    : null;
  const config = getSupabaseConfig();

  return (
    <SiteShell hideFooter>
      <div className="relative flex min-h-[calc(100vh-4.5rem)] items-center justify-center px-4 py-12 sm:px-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-10 left-1/4 h-80 w-80 rounded-full bg-[#54E5FF]/[0.09] blur-[130px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-10 right-1/4 h-80 w-80 rounded-full bg-[#8B5CF6]/[0.1] blur-[130px]"
        />

        <div className="relative grid w-full max-w-4xl overflow-hidden rounded-3xl border border-white/[0.12] bg-[#0B1020]/70 backdrop-blur-xl lg:grid-cols-12 shadow-[0_30px_90px_-30px_rgba(0,0,0,0.9)]">
          {/* Left editorial column */}
          <div className="hidden lg:flex lg:col-span-5 flex-col justify-between border-r border-white/[0.08] bg-gradient-to-br from-[#0F1730] via-[#0B1224] to-[#14102E] p-8">
            <Link href="/" className="inline-block">
              <VeyraLogo />
            </Link>

            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#54E5FF]">
                Experience Never Retires
              </p>
              <h2 className="font-display text-2xl font-semibold leading-snug text-[#F5F7FF]">
                Continue your conversations, bookings, and opportunities.
              </h2>
              <ul className="space-y-3 pt-2 text-xs text-[#A5AEC5]">
                <li className="flex items-center gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-[#54E5FF] shrink-0" />
                  Secured by Supabase Auth &amp; Row Level Security
                </li>
                <li className="flex items-center gap-2.5">
                  <CalendarClock className="h-4 w-4 text-[#8B5CF6] shrink-0" />
                  Real session bookings with overlap protection
                </li>
                <li className="flex items-center gap-2.5">
                  <Sparkles className="h-4 w-4 text-[#54E5FF] shrink-0" />
                  Explainable expertise matching across VEYRA
                </li>
              </ul>
            </div>

            <p className="text-[11px] text-[#77839E]">Where experience continues.</p>
          </div>

          {/* Right form column */}
          <div className="lg:col-span-7 p-7 sm:p-10 space-y-6">
            <div className="space-y-2.5 text-center lg:text-left">
              <Link href="/" className="inline-block lg:hidden mb-2">
                <VeyraLogo />
              </Link>
              <h1 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#F5F7FF]">
                Log in to VEYRA
              </h1>
              <p className="text-sm text-[#A5AEC5]">
                Enter your email and password to access your dashboard.
              </p>
            </div>
            <LoginForm
              demoMode={viewer.demoMode}
              missingVars={config.missing}
              nextPath={nextPath}
              bannerError={bannerError}
            />
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
