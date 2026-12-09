/** Where the student tour's speech bubble goes relative to the feature it points at. */

type Box = { left: number; top: number; right: number; bottom: number; width: number; height: number };
type Viewport = { width: number; height: number };

export type BubbleSide = "center" | "dock" | "right" | "above" | "below";
export type BubblePlace = {
  side: BubbleSide;
  style: { left?: number | string; top?: number; bottom?: number; transform: string };
  /** Tail position from the bubble's left edge, for "above" / "below". */
  tailX: number;
};

const GAP = 30; // highlight padding + room for the tail
const MARGIN = 12;
const TAIL_INSET = 28; // keeps the tail off the bubble's rounded corners

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export function placeBubble(target: Box | null, viewport: Viewport, bubbleWidth: number, bubbleHeight: number): BubblePlace {
  const half = bubbleWidth / 2;
  if (!target) {
    return { side: "center", style: { left: "50%", top: viewport.height / 2, transform: "translate(-50%, -50%)" }, tailX: half };
  }

  const targetX = target.left + target.width / 2;
  const left = clamp(targetX, half + MARGIN, viewport.width - half - MARGIN);
  const tailX = clamp(targetX - (left - half), TAIL_INSET, bubbleWidth - TAIL_INSET);
  const desktop = viewport.width >= 1024;
  const dock: BubblePlace = {
    // Long lists, or no room beside the target: park the bubble low, above the phone's bottom nav.
    side: "dock",
    style: { left: "50%", bottom: desktop ? 24 : 104, transform: "translateX(-50%)" },
    tailX,
  };

  if (desktop && target.right <= 260) {
    const top = clamp(target.top + target.height / 2, bubbleHeight / 2 + MARGIN, viewport.height - bubbleHeight / 2 - MARGIN);
    return { side: "right", style: { left: target.right + GAP, top, transform: "translateY(-50%)" }, tailX };
  }
  if (target.height > viewport.height * 0.45) return dock;

  // The side with more room; if the bubble doesn't fit there, it fits nowhere beside the target.
  if (target.top + target.height / 2 > viewport.height / 2) {
    if (target.top - GAP - bubbleHeight < MARGIN) return dock;
    return { side: "above", style: { left, bottom: viewport.height - target.top + GAP, transform: "translateX(-50%)" }, tailX };
  }
  if (target.bottom + GAP + bubbleHeight > viewport.height - MARGIN) return dock;
  return { side: "below", style: { left, top: target.bottom + GAP, transform: "translateX(-50%)" }, tailX };
}
