export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[60vh] flex-col items-center justify-center bg-[#080B16] px-4"
    >
      <div className="relative h-12 w-12">
        <span className="absolute inset-0 rounded-full border-2 border-white/[0.08]" />
        <span className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#54E5FF] border-r-[#8B5CF6] animate-spin" />
      </div>
      <p className="mt-4 text-xs font-medium tracking-wide text-[#A5AEC5]">
        Loading VEYRA...
      </p>
    </div>
  );
}
