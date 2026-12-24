"use client";

import Link from "next/link";
import { AlertCircle, RotateCcw } from "lucide-react";
import { Button, buttonStyles } from "@/components/ui/button";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-[#080B16] px-4 text-center">
      <div className="veyra-card max-w-md rounded-3xl p-8 space-y-5">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-500/30 bg-rose-500/12 text-rose-300">
          <AlertCircle className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <h1 className="font-display text-2xl font-semibold text-[#F5F7FF]">
            Something went wrong
          </h1>
          <p className="text-sm text-[#A5AEC5]">
            An unexpected error interrupted this page. Try reloading, or return to
            the homepage.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button variant="primary" size="md" onClick={reset}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Try Again
          </Button>
          <Link
            href="/"
            className={buttonStyles({ variant: "secondary", size: "md" })}
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
