"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Briefcase,
  CalendarClock,
  Compass,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  ShieldCheck,
  UserCog,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { signOutAction } from "@/lib/actions/auth";

const WORKSPACE_LINKS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/bookings", label: "Bookings", icon: CalendarClock },
  { href: "/messages", label: "Messages", icon: MessageSquare },
  { href: "/opportunities", label: "Opportunities", icon: Briefcase },
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/settings/profile", label: "Profile Settings", icon: UserCog },
];

export function DashboardSidebar({
  isAuthenticated,
  isAdmin = false,
}: {
  isAuthenticated: boolean;
  isAdmin?: boolean;
}) {
  const pathname = usePathname();
  const links = isAdmin
    ? [
        ...WORKSPACE_LINKS,
        {
          href: "/admin/verification",
          label: "Verification Queue",
          icon: ShieldCheck,
        },
      ]
    : WORKSPACE_LINKS;

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        aria-label="Workspace navigation"
        className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col border-r border-white/[0.08] bg-[#0B1020]/55 px-4 py-6"
      >
        <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#77839E]">
          Workspace
        </p>
        <nav className="mt-4 flex flex-1 flex-col gap-1">
          {links.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#54E5FF]/12 text-[#CFF6FF] border border-[#54E5FF]/25"
                    : "text-[#A5AEC5] border border-transparent hover:bg-white/[0.05] hover:text-[#F5F7FF]"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    active ? "text-[#54E5FF]" : "text-[#77839E]"
                  )}
                  aria-hidden="true"
                />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {isAuthenticated && (
          <form action={signOutAction} className="pt-4 border-t border-white/[0.08]">
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#A5AEC5] hover:bg-white/[0.05] hover:text-[#F5F7FF] transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4 text-[#77839E]" aria-hidden="true" />
              Log Out
            </button>
          </form>
        )}
      </aside>

      {/* Mobile horizontal scrollable workspace bar */}
      <nav
        aria-label="Workspace navigation mobile"
        className="lg:hidden flex items-center gap-1.5 overflow-x-auto border-b border-white/[0.08] bg-[#0B1020]/65 px-4 py-2.5"
      >
        {links.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                active
                  ? "bg-[#54E5FF]/14 text-[#CFF6FF] border border-[#54E5FF]/30"
                  : "text-[#A5AEC5] border border-transparent hover:bg-white/[0.06]"
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
