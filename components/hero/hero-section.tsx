"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { buttonStyles } from "@/components/ui/button";
import { HeroNetwork } from "./hero-network";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-white/[0.06]">
      {/* Subtle grid + layered ambient radial lighting */}
      <div
        aria-hidden="true"
        className="veyra-grid-bg pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_32%,transparent_78%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/4 h-[460px] w-[460px] rounded-full bg-[#54E5FF]/[0.08] blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 right-0 h-[500px] w-[500px] rounded-full bg-[#8B5CF6]/[0.1] blur-[130px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 pt-12 pb-16 sm:px-6 sm:pt-16 sm:pb-24 lg:px-8 lg:pt-20 lg:pb-28">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Left column: accessible HTML headline and CTAs */}
          <div className="lg:col-span-6 space-y-7">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-[#54E5FF]/25 bg-[#54E5FF]/[0.07] px-3.5 py-1.5 text-xs font-medium tracking-wide text-[#A6F2FF]">
                <Sparkles className="h-3.5 w-3.5 text-[#54E5FF]" aria-hidden="true" />
                Professional Experience Network
              </span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-4"
            >
              <h1 className="font-display text-4xl font-semibold leading-[1.06] tracking-[-0.03em] text-[#F5F7FF] sm:text-5xl lg:text-[62px]">
                Experience{" "}
                <span className="veyra-text-gradient">Never Retires.</span>
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-[#A5AEC5] sm:text-lg">
                Connect with experienced professionals, discover opportunities,
                and turn expertise into meaningful collaborations.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-wrap items-center gap-3.5"
            >
              <Link
                href="/discover"
                className={buttonStyles({ variant: "primary", size: "lg" })}
              >
                Explore Professionals
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/signup"
                className={buttonStyles({ variant: "secondary", size: "lg" })}
              >
                Join VEYRA
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.28 }}
              className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/[0.08] pt-6 text-xs text-[#A5AEC5]"
            >
              <span className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#54E5FF]" />
                Mentorship &amp; Advisory
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#8B5CF6]" />
                Direct Session Booking
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Curated Opportunities
              </span>
            </motion.div>
          </div>

          {/* Right column: Interactive 3D network sphere */}
          <div className="lg:col-span-6">
            <HeroNetwork />
          </div>
        </div>
      </div>
    </section>
  );
}
