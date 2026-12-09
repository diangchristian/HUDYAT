import { RotateCcw, Snail } from "lucide-react";

import { cn } from "@/lib/utils";

import type { useReferenceVideo } from "./use-reference-video";

// Big Again / Slow buttons: children replay and slow the sign without the tiny native controls.
export default function VideoButtons({ controls, textClass, compact = false, className }: { controls: ReturnType<typeof useReferenceVideo>; textClass: string; compact?: boolean; className?: string }) {
  const { slow, again, toggleSlow } = controls;
  const control = cn(
    "flex min-h-14 flex-1 items-center justify-center gap-2 rounded-2xl border-b-4 text-lg font-black active:translate-y-0.5 active:border-b-2",
    compact && "max-md:min-h-11 max-md:text-base",
  );
  return (
    <div className={cn("flex shrink-0 gap-2", className)}>
      <button type="button" onClick={again} className={cn(control, "border-[#CECECE] bg-white", textClass)}>
        <RotateCcw aria-hidden="true" className="size-6" /> Again
      </button>
      <button
        type="button"
        aria-pressed={slow}
        onClick={toggleSlow}
        className={cn(control, slow ? "border-[#B45309] bg-[#FBBF24] text-[#3C3C3C]" : cn("border-[#CECECE] bg-white", textClass))}
      >
        <Snail aria-hidden="true" className="size-6" /> {slow ? "Slow: on" : "Slow"}
      </button>
    </div>
  );
}
