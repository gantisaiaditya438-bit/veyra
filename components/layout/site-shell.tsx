import type { ReactNode } from "react";
import { getViewerContext } from "@/lib/data/queries";
import { DemoBanner } from "./demo-banner";
import { Navbar } from "./navbar";
import { Footer } from "./footer";

interface SiteShellProps {
  children: ReactNode;
  hideFooter?: boolean;
}

export async function SiteShell({ children, hideFooter = false }: SiteShellProps) {
  const viewer = await getViewerContext();

  return (
    <div className="flex min-h-screen flex-col bg-[#080B16] text-[#F5F7FF]">
      {viewer.demoMode && <DemoBanner />}
      <Navbar
        isAuthenticated={Boolean(viewer.user)}
        userName={viewer.profile?.full_name ?? viewer.user?.email ?? null}
        demoMode={viewer.demoMode}
      />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      {!hideFooter && <Footer />}
    </div>
  );
}
