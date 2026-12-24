import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import { VeyraLogo } from "@/components/ui/veyra-logo";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#080B16] px-4 text-center">
      <VeyraLogo size="lg" />
      <h1 className="mt-8 font-display text-4xl font-semibold text-[#F5F7FF]">
        Page not found
      </h1>
      <p className="mt-3 max-w-md text-sm text-[#A5AEC5]">
        The profile or page you requested could not be found in the VEYRA network.
      </p>
      <div className="mt-7 flex gap-3">
        <Link href="/" className={buttonStyles({ variant: "primary", size: "md" })}>
          Return Home
        </Link>
        <Link
          href="/discover"
          className={buttonStyles({ variant: "secondary", size: "md" })}
        >
          Discover Professionals
        </Link>
      </div>
    </div>
  );
}
