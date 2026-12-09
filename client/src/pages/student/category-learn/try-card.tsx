/*
 * Try step: the practice camera with a small "Copy this" sign pinned on. Tapping the sign pops it
 * out, as tall as the camera, so a child can check the hand shape up close, then pops it back.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Maximize2, X } from "lucide-react";

import PracticeCamera from "@/components/common/practice-camera";
import ReferenceMedia from "@/components/common/reference-media";
import { categorySlug } from "@/lib/practice";
import { cn } from "@/lib/utils";

import type { LessonPrompt } from "./learn-session";
import { useReferenceVideo } from "./use-reference-video";
import VideoButtons from "./video-buttons";

const FRAME = "rounded-3xl border-4 border-[#7C3AED] bg-white p-2 shadow-[0_6px_0_#0000001a] sm:p-3";
const CONTROLS_HEIGHT = 64; // VideoButtons' min-h-14 + SignBig's mt-2: change together

// As tall as the camera's picture, as wide as the sign's own shape (no black bars), always inside the screen.
function popupSize(frame: HTMLElement, thumb: HTMLElement, hasVideo: boolean) {
  const padding = parseFloat(getComputedStyle(frame).paddingTop) * 2;
  let height = frame.clientHeight - padding - (hasVideo ? CONTROLS_HEIGHT : 0);
  const img = thumb.querySelector("img");
  // shortcut: videos are assumed 16:9 (not loaded yet when tapped); measure them if portrait videos appear.
  const ratio = !hasVideo && img?.naturalWidth ? img.naturalWidth / img.naturalHeight : 16 / 9;
  height = Math.min(height, window.innerHeight - 96 - (hasVideo ? CONTROLS_HEIGHT : 0));
  let width = height * ratio;
  const maxWidth = window.innerWidth - 64;
  if (width > maxWidth) [width, height] = [maxWidth, maxWidth / ratio];
  return { width: Math.round(width), height: Math.round(height) };
}

const animated = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// The transform that lays the popup over the thumbnail: it grows out of it and shrinks back into it.
function overThumb(thumb: HTMLElement, card: HTMLElement) {
  const a = thumb.getBoundingClientRect();
  const b = card.getBoundingClientRect();
  const dx = a.left + a.width / 2 - (b.left + b.width / 2);
  const dy = a.top + a.height / 2 - (b.top + b.height / 2);
  return `translate(${dx}px, ${dy}px) scale(${a.width / b.width}) rotate(-6deg)`;
}

// Its own component so Slow starts off each time the popup opens.
function SignBig({ prompt, size }: { prompt: LessonPrompt; size: { width: number; height: number } }) {
  const controls = useReferenceVideo();
  return (
    <>
      <div style={size}>
        <ReferenceMedia
          videoRef={controls.video}
          videoUrl={prompt.referenceVideoUrl}
          imageUrl={prompt.referenceImageUrl}
          label={prompt.label}
          className="aspect-auto h-full bg-black"
        />
      </div>
      {prompt.referenceVideoUrl && <VideoButtons controls={controls} textClass="text-[#3C3C3C]" className="mt-2" />}
    </>
  );
}

export default function TryCard({ prompt, title, onCorrect }: { prompt: LessonPrompt; title: string; onCorrect: () => void }) {
  const [size, setSize] = useState<{ width: number; height: number } | null>(null); // null = closed
  const frame = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const closing = useRef(false);

  // Callback ref: runs once the popup is in the page, so both rects can be measured. Stable, so re-renders don't replay it.
  const grow = useCallback((el: HTMLDivElement | null) => {
    card.current = el;
    if (!el || !thumb.current || !animated()) return;
    el.animate([{ transform: overThumb(thumb.current, el), opacity: 0.4 }, { transform: "none", opacity: 1 }], {
      duration: 380,
      easing: "cubic-bezier(.2,1.25,.4,1)", // small overshoot: a "pop"
    });
    backdrop.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250 });
  }, []);

  const close = useCallback(async () => {
    if (closing.current) return;
    closing.current = true;
    if (card.current && thumb.current && animated()) {
      backdrop.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: "forwards" });
      await card.current.animate([{ transform: "none", opacity: 1 }, { transform: overThumb(thumb.current, card.current), opacity: 0.4 }], {
        duration: 240,
        easing: "cubic-bezier(.5,0,.75,0)",
        fill: "forwards",
      }).finished;
    }
    closing.current = false;
    setSize(null);
    thumb.current?.focus();
  }, []);

  // While open: the page behind can't be focused, tapped or scrolled, and Escape closes from anywhere.
  const open = size !== null;
  useEffect(() => {
    if (!open) return;
    const root = document.getElementById("root");
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && void close();
    if (root) root.inert = true;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      if (root) root.inert = false;
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  return (
    <div ref={frame} className={cn("relative", FRAME)}>
      {prompt.referenceImageUrl && (
        // Bottom corner: the top-right corner holds the camera's STOP button.
        <button
          ref={thumb}
          type="button"
          onClick={() => setSize(popupSize(frame.current!, thumb.current!, Boolean(prompt.referenceVideoUrl)))}
          aria-label={`See the ${prompt.label} sign big`}
          aria-haspopup="dialog"
          style={{ visibility: size ? "hidden" : undefined }}
          className="absolute -bottom-5 right-3 z-10 w-20 -rotate-6 rounded-xl bg-white p-1 pb-1.5 text-center shadow-[0_4px_10px_#0000002a] transition-transform duration-150 hover:-rotate-3 hover:scale-105 focus-visible:ring-4 focus-visible:ring-hudyat-gold focus-visible:outline-none active:scale-90 motion-reduce:transition-none sm:w-24"
        >
          <ReferenceMedia imageUrl={prompt.referenceImageUrl} label={prompt.label} className="pointer-events-none aspect-square rounded-lg" />
          <span className="mt-0.5 flex items-center justify-center gap-1 text-xs font-black text-[#7C3AED] uppercase">
            <Maximize2 aria-hidden="true" className="size-3" /> Copy this
          </span>
        </button>
      )}
      <PracticeCamera category={categorySlug(title)} targetLabel={prompt.modelClass} onCorrect={onCorrect} bare />

      {/* Portal: a transformed ancestor would otherwise trap the fixed overlay inside the lesson card. */}
      {size &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${prompt.label} sign`}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 font-body"
          >
            <div ref={backdrop} onClick={() => void close()} className="absolute inset-0 bg-[#1f1300]/75 backdrop-blur-sm" />
            <div ref={grow} className={cn("relative", FRAME)}>
              <button
                type="button"
                autoFocus
                onClick={() => void close()}
                aria-label="Close"
                className="absolute -top-3 -right-3 z-10 flex size-12 items-center justify-center rounded-full border-4 border-[#7C3AED] bg-white text-[#7C3AED] shadow-[0_4px_0_#0000001a] focus-visible:ring-4 focus-visible:ring-hudyat-gold focus-visible:outline-none active:scale-90"
              >
                <X aria-hidden="true" className="size-6" strokeWidth={3} />
              </button>
              <SignBig prompt={prompt} size={size} />
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
