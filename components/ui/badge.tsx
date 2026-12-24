import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type BadgeVariant =
  | "default"
  | "cyan"
  | "violet"
  | "emerald"
  | "amber"
  | "rose"
  | "sample";

const variantStyles: Record<BadgeVariant, string> = {
  default: "bg-white/[0.06] text-[#CBD5E1] border-white/[0.12]",
  cyan: "bg-[#54E5FF]/10 text-[#8CEEFF] border-[#54E5FF]/25",
  violet: "bg-[#8B5CF6]/12 text-[#C9B4FF] border-[#8B5CF6]/30",
  emerald: "bg-emerald-500/12 text-emerald-300 border-emerald-500/25",
  amber: "bg-amber-500/12 text-amber-200 border-amber-500/25",
  rose: "bg-rose-500/12 text-rose-200 border-rose-500/25",
  sample: "bg-slate-400/10 text-slate-300 border-slate-400/25",
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({
  className,
  variant = "default",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide whitespace-nowrap",
        variantStyles[variant],
        className
      )}
      {...props}
    />
  );
}
