import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "outline";
type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[#54E5FF] text-[#080B16] font-semibold hover:bg-[#7CEBFF] active:scale-[0.99] shadow-[0_0_24px_-6px_rgba(84,229,255,0.55)]",
  secondary:
    "bg-white/[0.06] text-[#F5F7FF] border border-white/[0.14] hover:bg-white/[0.1] hover:border-white/[0.26] active:scale-[0.99]",
  outline:
    "bg-transparent text-[#F5F7FF] border border-[#54E5FF]/35 hover:bg-[#54E5FF]/10 hover:border-[#54E5FF]/60",
  ghost:
    "bg-transparent text-[#A5AEC5] hover:text-[#F5F7FF] hover:bg-white/[0.06]",
  danger:
    "bg-rose-500/15 text-rose-200 border border-rose-500/30 hover:bg-rose-500/25",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-xs rounded-lg gap-1.5",
  md: "h-11 px-5 text-sm rounded-xl gap-2",
  lg: "h-12 px-6 text-sm sm:text-[15px] rounded-xl gap-2.5",
};

export function buttonStyles({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  return cn(
    "inline-flex items-center justify-center whitespace-nowrap font-medium transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
    variantClasses[variant],
    sizeClasses[size],
    className
  );
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={buttonStyles({ variant, size, className })}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";
