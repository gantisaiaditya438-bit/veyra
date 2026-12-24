import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/layout/site-shell";
import { VeyraLogo } from "@/components/ui/veyra-logo";
import { UpdatePasswordForm } from "@/components/auth/auth-forms";
import { getViewerContext } from "@/lib/data/queries";
import { getSupabaseConfig } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Update Password",
};

export default async function UpdatePasswordPage() {
  const viewer = await getViewerContext();
  const config = getSupabaseConfig();

  return (
    <SiteShell hideFooter>
      <div className="flex min-h-[calc(100vh-4.5rem)] items-center justify-center px-4 py-12">
        <div className="veyra-card w-full max-w-md rounded-3xl p-7 sm:p-8 space-y-6">
          <div className="space-y-3 text-center">
            <Link href="/" className="inline-block">
              <VeyraLogo />
            </Link>
            <h1 className="font-display text-2xl font-semibold text-[#F5F7FF]">
              Choose a new password
            </h1>
            <p className="text-sm text-[#A5AEC5]">
              Set a strong password to secure your VEYRA account.
            </p>
          </div>
          <UpdatePasswordForm demoMode={viewer.demoMode} missingVars={config.missing} />
        </div>
      </div>
    </SiteShell>
  );
}
