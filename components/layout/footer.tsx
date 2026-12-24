import Link from "next/link";
import { VeyraLogo } from "@/components/ui/veyra-logo";

export function Footer() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#060912]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5 space-y-4">
            <Link href="/" className="inline-block">
              <VeyraLogo />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-[#A5AEC5]">
              <span className="font-medium text-[#F5F7FF]">
                Experience Never Retires.
              </span>{" "}
              Where experience continues. Connecting seasoned professionals,
              founders, students, and organizations for meaningful work.
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#77839E]">
              Network
            </h3>
            <ul className="space-y-2.5 text-sm text-[#A5AEC5]">
              <li>
                <Link href="/discover" className="hover:text-[#F5F7FF] transition-colors">
                  Discover
                </Link>
              </li>
              <li>
                <Link href="/opportunities" className="hover:text-[#F5F7FF] transition-colors">
                  Opportunities
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="hover:text-[#F5F7FF] transition-colors">
                  How It Works
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#77839E]">
              Workspace
            </h3>
            <ul className="space-y-2.5 text-sm text-[#A5AEC5]">
              <li>
                <Link href="/dashboard" className="hover:text-[#F5F7FF] transition-colors">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link href="/bookings" className="hover:text-[#F5F7FF] transition-colors">
                  Bookings
                </Link>
              </li>
              <li>
                <Link href="/settings/profile" className="hover:text-[#F5F7FF] transition-colors">
                  Profile Settings
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#77839E]">
              Account
            </h3>
            <ul className="space-y-2.5 text-sm text-[#A5AEC5]">
              <li>
                <Link href="/login" className="hover:text-[#F5F7FF] transition-colors">
                  Log In
                </Link>
              </li>
              <li>
                <Link href="/signup" className="hover:text-[#F5F7FF] transition-colors">
                  Join VEYRA
                </Link>
              </li>
              <li>
                <Link href="/reset-password" className="hover:text-[#F5F7FF] transition-colors">
                  Reset Password
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/[0.07] pt-6 text-xs text-[#77839E] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} VEYRA. Built for lasting expertise.</p>
          <p>Sample showcase profiles are labeled clearly during development.</p>
        </div>
      </div>
    </footer>
  );
}
