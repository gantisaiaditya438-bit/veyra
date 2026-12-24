import { Info } from "lucide-react";

export function DemoBanner() {
  return (
    <div
      role="status"
      className="border-b border-[#54E5FF]/20 bg-[#54E5FF]/[0.06] text-[#CFF6FF]"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-2 px-4 py-2 text-center text-xs sm:px-6 lg:px-8">
        <Info className="h-3.5 w-3.5 shrink-0 text-[#54E5FF]" aria-hidden="true" />
        <span>
          <strong className="font-semibold text-[#F5F7FF]">Demo Mode:</strong>{" "}
          Previewing clearly labeled sample data. Connect Supabase credentials in{" "}
          <code className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-[11px]">
            .env.local
          </code>{" "}
          to enable live authentication, profiles, bookings, and opportunities.
        </span>
      </div>
    </div>
  );
}
