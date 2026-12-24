export function HeroFallback() {
  return (
    <div
      className="relative flex h-full w-full items-center justify-center"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 520 520"
        className="h-full max-h-[460px] w-full max-w-[460px]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="veyra-hero-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#54E5FF" stopOpacity="0.18" />
            <stop offset="52%" stopColor="#8B5CF6" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#080B16" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="veyra-orbit-a" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#54E5FF" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.15" />
          </linearGradient>
        </defs>
        <circle cx="260" cy="260" r="240" fill="url(#veyra-hero-glow)" />
        <ellipse
          cx="260"
          cy="260"
          rx="212"
          ry="82"
          transform="rotate(-22 260 260)"
          stroke="url(#veyra-orbit-a)"
          strokeWidth="1.2"
        />
        <ellipse
          cx="260"
          cy="260"
          rx="224"
          ry="74"
          transform="rotate(28 260 260)"
          stroke="#8B5CF6"
          strokeOpacity="0.35"
          strokeWidth="1.1"
        />
        <circle
          cx="260"
          cy="260"
          r="138"
          stroke="#54E5FF"
          strokeOpacity="0.22"
          strokeDasharray="4 6"
        />
        <circle cx="260" cy="260" r="82" stroke="#93C5FD" strokeOpacity="0.18" />
        {/* Delicate mesh edges */}
        <path
          d="M170 210L260 140L350 206L340 318L244 378L164 306Z"
          stroke="#54E5FF"
          strokeOpacity="0.28"
        />
        <path
          d="M170 210L260 260L350 206M260 140L260 260L244 378M164 306L260 260L340 318"
          stroke="#8B5CF6"
          strokeOpacity="0.28"
        />
        {/* Nodes */}
        <circle cx="260" cy="140" r="5" fill="#54E5FF" />
        <circle cx="350" cy="206" r="4.5" fill="#8B5CF6" />
        <circle cx="340" cy="318" r="5" fill="#54E5FF" />
        <circle cx="244" cy="378" r="4" fill="#A78BFA" />
        <circle cx="164" cy="306" r="4.5" fill="#7DD3FC" />
        <circle cx="170" cy="210" r="5" fill="#8B5CF6" />
        <circle cx="260" cy="260" r="6" fill="#CFF6FF" />
        <circle cx="428" cy="176" r="3.5" fill="#54E5FF" />
        <circle cx="88" cy="336" r="3.5" fill="#8B5CF6" />
      </svg>
    </div>
  );
}
