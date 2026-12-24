import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  showWordmark?: boolean;
  size?: "sm" | "md" | "lg";
}

const SIZES = {
  sm: { icon: 24, text: "text-[15px]" },
  md: { icon: 28, text: "text-[17px]" },
  lg: { icon: 34, text: "text-[21px]" },
};

export function VeyraLogo({
  className,
  showWordmark = true,
  size = "md",
}: LogoProps) {
  const s = SIZES[size];
  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <svg
        width={s.icon}
        height={s.icon}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="veyra-mark-grad" x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#54E5FF" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
        </defs>
        <circle
          cx="18"
          cy="18"
          r="15.5"
          stroke="url(#veyra-mark-grad)"
          strokeWidth="1.25"
          strokeOpacity="0.45"
        />
        <path
          d="M10.5 12L18 25.5L25.5 12"
          stroke="url(#veyra-mark-grad)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="18" cy="11.5" r="2.1" fill="#54E5FF" />
      </svg>
      {showWordmark && (
        <span
          className={cn(
            "font-display font-semibold tracking-[0.22em] text-[#F5F7FF]",
            s.text
          )}
        >
          VEYRA
        </span>
      )}
    </span>
  );
}
