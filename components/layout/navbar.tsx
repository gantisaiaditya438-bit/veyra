"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Menu, X, LayoutDashboard, LogOut } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { VeyraLogo } from "@/components/ui/veyra-logo";
import { buttonStyles } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { signOutAction } from "@/lib/actions/auth";

interface NavbarProps {
  isAuthenticated: boolean;
  userName?: string | null;
  demoMode?: boolean;
}

const NAV_LINKS = [
  { href: "/discover", label: "Discover" },
  { href: "/opportunities", label: "Opportunities" },
  { href: "/#how-it-works", label: "How It Works" },
];

export function Navbar({ isAuthenticated, userName }: NavbarProps) {
  const pathname = usePathname();
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const mobileOpen = openForPath === pathname;
  const setMobileOpen = (open: boolean | ((prev: boolean) => boolean)) => {
    setOpenForPath((prevPath) => {
      const currentlyOpen = prevPath === pathname;
      const nextOpen = typeof open === "function" ? open(currentlyOpen) : open;
      return nextOpen ? pathname : null;
    });
  };
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-300",
        scrolled
          ? "bg-[#080B16]/82 backdrop-blur-xl border-b border-white/[0.08]"
          : "bg-[#080B16]/45 backdrop-blur-md border-b border-transparent"
      )}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="rounded-lg focus-visible:outline-2 focus-visible:outline-[#54E5FF]"
          aria-label="VEYRA Home"
        >
          <VeyraLogo />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1"
        >
          {NAV_LINKS.map((item) => {
            const active =
              item.href !== "/#how-it-works" &&
              (pathname === item.href || pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                  active
                    ? "text-[#F5F7FF] bg-white/[0.07]"
                    : "text-[#A5AEC5] hover:text-[#F5F7FF] hover:bg-white/[0.04]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          {isAuthenticated ? (
            <>
              <Link
                href="/dashboard"
                className={buttonStyles({ variant: "secondary", size: "sm" })}
              >
                <LayoutDashboard className="h-3.5 w-3.5 text-[#54E5FF]" />
                {userName ? userName.split(" ")[0] : "Dashboard"}
              </Link>
              <form action={signOutAction}>
                <button
                  type="submit"
                  className={buttonStyles({ variant: "ghost", size: "sm" })}
                  aria-label="Log out"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Log Out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className={buttonStyles({ variant: "ghost", size: "sm" })}
              >
                Log In
              </Link>
              <Link
                href="/signup"
                className={buttonStyles({ variant: "primary", size: "sm" })}
              >
                Join VEYRA
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.04] text-[#F5F7FF] hover:bg-white/[0.08]"
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="md:hidden overflow-hidden border-b border-white/[0.08] bg-[#080B16]/96 backdrop-blur-xl"
          >
            <nav
              aria-label="Mobile navigation"
              className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6"
            >
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-4 py-3 text-sm font-medium text-[#D1D8EA] hover:bg-white/[0.06] hover:text-[#F5F7FF]"
                >
                  {item.label}
                </Link>
              ))}
              <div className="my-2 border-t border-white/[0.08]" />
              {isAuthenticated ? (
                <>
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className={buttonStyles({ variant: "secondary", size: "md", className: "w-full justify-start" })}
                  >
                    <LayoutDashboard className="h-4 w-4 text-[#54E5FF]" />
                    Dashboard
                  </Link>
                  <form action={signOutAction} className="w-full">
                    <button
                      type="submit"
                      className={buttonStyles({ variant: "ghost", size: "md", className: "w-full justify-start" })}
                    >
                      <LogOut className="h-4 w-4" />
                      Log Out
                    </button>
                  </form>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className={buttonStyles({ variant: "secondary", size: "md" })}
                  >
                    Log In
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setMobileOpen(false)}
                    className={buttonStyles({ variant: "primary", size: "md" })}
                  >
                    Join VEYRA
                  </Link>
                </div>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
