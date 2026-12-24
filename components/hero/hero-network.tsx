"use client";

import dynamic from "next/dynamic";
import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Briefcase, Compass, Sparkles } from "lucide-react";
import { HeroFallback } from "./hero-fallback";

const NetworkScene = dynamic(() => import("@/components/three/network-scene"), {
  ssr: false,
  loading: () => <HeroFallback />,
});

class SceneErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function canUseWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export function HeroNetwork() {
  const containerRef = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const [sceneReady, setSceneReady] = useState(false);
  const [useStaticFallback, setUseStaticFallback] = useState(false);
  const [isCompact, setIsCompact] = useState(false);

  useEffect(() => {
    const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqCompact = window.matchMedia("(max-width: 767px)");

    const evaluate = () => {
      setIsCompact(mqCompact.matches);
      if (mqReduce.matches || !canUseWebGL()) {
        setUseStaticFallback(true);
      } else {
        setUseStaticFallback(false);
      }
      setSceneReady(true);
    };

    evaluate();
    mqReduce.addEventListener("change", evaluate);
    mqCompact.addEventListener("change", evaluate);
    return () => {
      mqReduce.removeEventListener("change", evaluate);
      mqCompact.removeEventListener("change", evaluate);
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    pointer.current = {
      x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
      y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
    };
  };

  const handlePointerLeave = () => {
    pointer.current = { x: 0, y: 0 };
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative mx-auto h-[340px] w-full max-w-[600px] sm:h-[430px] lg:h-[520px]"
    >
      {/* Atmospheric backglow behind the spherical network */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 rounded-full bg-[radial-gradient(circle_at_50%_50%,rgba(84,229,255,0.16),rgba(139,92,246,0.12)_45%,transparent_72%)] blur-2xl"
      />

      <div className="relative h-full w-full">
        {!sceneReady || useStaticFallback ? (
          <HeroFallback />
        ) : (
          <SceneErrorBoundary fallback={<HeroFallback />}>
            <NetworkScene pointer={pointer} isCompact={isCompact} />
          </SceneErrorBoundary>
        )}
      </div>

      {/* Floating glassmorphic professional cards around the 3D scene */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="veyra-glass pointer-events-none hidden sm:flex items-center gap-3 rounded-2xl px-3.5 py-2.5 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.9)] absolute top-10 left-0 lg:-left-2"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#54E5FF]/14 border border-[#54E5FF]/30 text-[#54E5FF]">
          <Compass className="h-4 w-4" aria-hidden="true" />
        </div>
        <div>
          <p className="text-xs font-semibold text-[#F5F7FF]">Systems Architecture</p>
          <p className="text-[11px] text-[#A5AEC5]">Advisory · Sample Profile</p>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="veyra-glass pointer-events-none hidden sm:flex items-center gap-3 rounded-2xl px-3.5 py-2.5 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.9)] absolute bottom-16 right-0 lg:-right-2"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#8B5CF6]/18 border border-[#8B5CF6]/35 text-[#C9B4FF]">
          <Briefcase className="h-4 w-4" aria-hidden="true" />
        </div>
        <div>
          <p className="text-xs font-semibold text-[#F5F7FF]">Fractional CFO & M&amp;A</p>
          <p className="text-[11px] text-[#A5AEC5]">Board &amp; Strategy · Remote</p>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.65, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="veyra-glass pointer-events-none hidden lg:flex items-center gap-2.5 rounded-full px-3.5 py-2 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.9)] absolute bottom-4 left-10"
      >
        <Sparkles className="h-3.5 w-3.5 text-[#54E5FF]" aria-hidden="true" />
        <p className="text-[11px] font-medium text-[#D7E2F4]">
          Mentorship · Consulting · Projects
        </p>
      </motion.div>
    </div>
  );
}
