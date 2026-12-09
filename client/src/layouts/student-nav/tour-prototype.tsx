/* eslint-disable react-refresh/only-export-components -- prototype file */
/*
 * PROTOTYPE, delete me: ?variant=tour-* on any student page (dev only, nothing is saved).
 * Question: with the mascot as a buddy, what STRUCTURE best teaches a deaf child
 * what every student page does?
 *   tour-grand  one continuous tour that walks the child through every page
 *   tour-pages  a short buddy tour the first time each page is opened
 *   tour-book   a "?" buddy button that opens a picture book, one spread per page
 * Earlier mechanism comparison (spotlight / buddy / cards) lives in commit 244afa7.
 */
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router";
import { Camera, ChevronLeft, ChevronRight, Hand, Lightbulb, MessageCircle, Pointer, RotateCcw, X } from "lucide-react";

import ElevatedButton from "@/components/ui/elavated-button";
import { LessonCharacter } from "@/components/common/learn-card/characters";
import "@/components/common/learn-card/learn-card.css";
import "@/pages/student/category-learn/learn-session.css";
import CartoonNavIcon from "./cartoon-nav-icon";

export const TOUR_VARIANTS = [
  { key: "tour-grand", name: "Grand tour" },
  { key: "tour-pages", name: "First-visit hints" },
  { key: "tour-book", name: "Help picture book" },
];

export const isTourVariant = (variant: string | null): variant is string =>
  TOUR_VARIANTS.some((item) => item.key === variant);

/* ---------- Content: what each page does (shared by all variants) ---------- */

type Spot = { target?: string; text: string; extra?: ReactNode };
type PageGuide = { nav: string; path: string; title: string; summary: string; spots: Spot[] };

function FourSteps() {
  const steps = [
    { label: "Meaning", icon: Lightbulb, cls: "bg-amber-400 text-gray-900" },
    { label: "When", icon: MessageCircle, cls: "bg-sky-600 text-white" },
    { label: "How", icon: Hand, cls: "bg-emerald-600 text-white" },
    { label: "Try", icon: Camera, cls: "bg-rose-600 text-white" },
  ];
  return (
    <div className="mt-3 flex justify-center gap-2">
      {steps.map(({ label, icon: Icon, cls }, i) => (
        <div key={label} className="flex flex-col items-center gap-1">
          <span className={`flex size-11 items-center justify-center rounded-full ${cls}`}>
            <Icon className="size-6" />
          </span>
          <span className="text-xs font-black text-[#3C3C3C]">{i + 1}. {label}</span>
        </div>
      ))}
    </div>
  );
}

const PAGES: PageGuide[] = [
  {
    nav: "Home", path: "/student/home", title: "Home", summary: "Your lesson for today is here.",
    spots: [
      { target: "main article", text: "Tap here to start today's lesson." },
      { target: 'main nav[aria-label="Modes"]', text: "Learn, practice, or play a quiz." },
      { target: 'main section[aria-labelledby="sticker-heading"]', text: "Finish a lesson. Get a sticker!" },
    ],
  },
  {
    nav: "Learn", path: "/student/learn", title: "Learn", summary: "Learn new signs, step by step.",
    spots: [
      { target: 'main div:has(> section[aria-labelledby^="learning-area-"])', text: "Pick a lesson to learn new signs." },
      { text: "Every sign has 4 steps.", extra: <FourSteps /> },
    ],
  },
  {
    nav: "Practice", path: "/student/practice", title: "Practice", summary: "Sign with your camera. Play again and again!",
    spots: [{ target: "main .grid", text: "Pick a lesson. Sign with your camera!" }],
  },
  {
    nav: "Assessment", path: "/student/assessment", title: "Quiz", summary: "Play a quiz. Get stars!",
    spots: [
      { target: 'main div:has(> section[aria-labelledby^="quiz-area-"])', text: "Finish a lesson first. Then play its quiz!" },
      { text: "Pass the quiz. Then show the signs from memory!" },
    ],
  },
  {
    nav: "My Progress", path: "/student/progress", title: "My Progress", summary: "See how far you got.",
    spots: [{ target: 'main div:has(> section[aria-labelledby^="progress-area-"])', text: "See how far you got in each lesson." }],
  },
  {
    nav: "Other", path: "/student/settings", title: "Settings", summary: "Pick your face and change your password.",
    spots: [{ target: "main [aria-pressed]", text: "Pick a face you like!" }],
  },
];

/* ---------- Shared pieces ---------- */

// Desktop sidebar and mobile bottom nav both render each link; Home's mode tiles reuse
// data-nav-name too, so only look inside the real navs.
const navSelector = (name: string) =>
  `.student-nav-sidebar [data-nav-name="${name}"], .student-nav-bottom [data-nav-name="${name}"]`;

const visibleEl = (selector?: string) =>
  selector
    ? [...document.querySelectorAll<HTMLElement>(selector)].find((el) => el.getClientRects().length > 0)
    : undefined;

type Target = { rect: DOMRect; radius: number };

/** Follows the target's box every frame (prototype: simplest way to track scroll/resize/data loading). */
function useTarget(selector?: string): Target | null {
  const [target, setTarget] = useState<Target | null>(null);
  useEffect(() => {
    let frame = 0;
    let last = "";
    let scrolled = false;
    const tick = () => {
      const el = visibleEl(selector);
      const rect = el?.getBoundingClientRect();
      if (el && rect && !scrolled && !el.closest(".student-nav-bottom, .student-nav-sidebar")) {
        scrolled = true;
        el.scrollIntoView({ block: rect.height > window.innerHeight * 0.45 ? "start" : "center", behavior: "smooth" });
      }
      const key = rect ? `${rect.x},${rect.y},${rect.width},${rect.height}` : "";
      if (key !== last) {
        last = key;
        setTarget(el && rect ? { rect, radius: parseFloat(getComputedStyle(el).borderTopLeftRadius) || 16 } : null);
      }
      frame = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(frame);
  }, [selector]);
  return target;
}

function Mascot({ mood = "talk", className = "size-20" }: { mood?: "talk" | "cheer"; className?: string }) {
  return (
    <span className={`block shrink-0 ls-mood-${mood}`}>
      <LessonCharacter title="Hudyat" color="blue" className={className} />
    </span>
  );
}

const PAD = 10;
const EDGE = 6;
const DIM = "rgba(30, 22, 8, 0.7)";

/** Clear, glowing hole around the target; everything else is dimmed. */
function Highlight({ rect, radius, tap }: Target & { tap: boolean }) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const left = Math.max(rect.left - PAD, EDGE);
  const top = Math.max(rect.top - PAD, EDGE);
  const right = Math.min(rect.right + PAD, w - EDGE);
  const bottom = Math.min(rect.bottom + PAD, h - EDGE);
  return (
    <div
      className="pointer-events-none fixed transition-all duration-300 ease-out"
      style={{ left, top, width: right - left, height: bottom - top, borderRadius: radius + PAD, boxShadow: `0 0 0 9999px ${DIM}` }}
    >
      <div className="absolute inset-0 rounded-[inherit] border-4 border-hudyat-gold shadow-[0_0_0_3px_white]" />
      <div className="tour-glow absolute inset-0 rounded-[inherit]" />
      {tap && (
        // "Tap here" ripple with a hand, on the thing the child must press.
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <span className="tour-tap absolute -left-8 -top-8 size-16 rounded-full border-4 border-white" />
          <span className="tour-tap absolute -left-8 -top-8 size-16 rounded-full border-4 border-white [animation-delay:0.6s]" />
          <Pointer className="tour-press relative left-2 top-3 size-10 fill-white text-[#3C3C3C] drop-shadow" strokeWidth={2} />
        </div>
      )}
    </div>
  );
}

type Side = "center" | "dock" | "right" | "above" | "below";

/** Speech bubble that points at its target (or sits centred when there is none). */
function Buddy({
  selector, icon, title, text, extra, actions, progress, blockPage = true, tap = false,
}: {
  selector?: string; icon?: ReactNode; title?: string; text: string; extra?: ReactNode; actions?: ReactNode;
  progress?: { at: number; of: number }; blockPage?: boolean; tap?: boolean;
}) {
  const target = useTarget(selector);
  const w = window.innerWidth;
  const h = window.innerHeight;
  const bubbleW = Math.min(352, w - 24);

  let side: Side = "center";
  let style: CSSProperties = { left: "50%", top: "50%", transform: "translate(-50%, -50%)" };
  let tailX = bubbleW / 2;
  if (target) {
    const { rect } = target;
    const centreX = Math.min(Math.max(rect.left + rect.width / 2, bubbleW / 2 + 12), w - bubbleW / 2 - 12);
    tailX = Math.min(Math.max(rect.left + rect.width / 2 - (centreX - bubbleW / 2), 28), bubbleW - 28);
    if (rect.right <= 260 && w >= 1024) {
      side = "right";
      style = { left: rect.right + PAD + 22, top: rect.top + rect.height / 2, transform: "translateY(-50%)" };
    } else if (rect.height > h * 0.45) {
      side = "dock"; // Big targets (lesson grids): park the bubble low, above the bottom nav.
      style = { left: "50%", bottom: w >= 1024 ? 88 : 104, transform: "translateX(-50%)" };
    } else if (rect.top + rect.height / 2 > h / 2) {
      side = "above";
      style = { left: centreX, bottom: h - rect.top + PAD + 20, transform: "translateX(-50%)" };
    } else {
      side = "below";
      style = { left: centreX, top: rect.bottom + PAD + 20, transform: "translateX(-50%)" };
    }
  }

  const tail = "absolute size-5 rotate-45 border-hudyat-gold bg-white";
  return (
    <div className={`fixed inset-0 z-50 ${blockPage ? "" : "pointer-events-none"}`}>
      {target ? <Highlight {...target} tap={tap} /> : <div className="fixed inset-0" style={{ background: DIM }} />}
      <div
        role="dialog"
        aria-live="polite"
        className="tour-pop pointer-events-auto fixed rounded-3xl border-4 border-hudyat-gold bg-white p-4 font-body shadow-[0_6px_0_#d9a93a] transition-[left,top,bottom] duration-300"
        style={{ ...style, width: bubbleW }}
      >
        {side === "above" && <span className={`${tail} -bottom-3 -ml-2.5 border-b-4 border-r-4`} style={{ left: tailX }} />}
        {side === "below" && <span className={`${tail} -top-3 -ml-2.5 border-l-4 border-t-4`} style={{ left: tailX }} />}
        {side === "right" && <span className={`${tail} -left-3 top-1/2 -mt-2.5 border-b-4 border-l-4`} />}
        <div className={`flex gap-3 ${side === "center" ? "flex-col items-center text-center" : "items-center"}`}>
          {icon && <span className={`flex shrink-0 items-center justify-center ${side === "center" ? "size-24 text-7xl" : "size-14"}`}>{icon}</span>}
          <div className="min-w-0">
            {title && <p className="text-2xl font-black leading-tight text-[#3C3C3C]">{title}</p>}
            <p className="mt-0.5 text-lg font-bold leading-snug text-[#5A5A5A]">{text}</p>
          </div>
        </div>
        {extra}
        {(actions || progress) && (
          <div className="mt-4 flex items-center justify-between gap-2">
            {actions}
          </div>
        )}
        {progress && (
          <div className="mt-3 flex justify-center gap-1.5" aria-hidden="true">
            {Array.from({ length: progress.of }, (_, i) => (
              <span key={i} className={`h-2 rounded-full transition-all ${i === progress.at ? "w-6 bg-hudyat-gold" : i < progress.at ? "w-2 bg-hudyat-gold/60" : "w-2 bg-amber-100"}`} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const SkipLink = ({ onClick }: { onClick: () => void }) => (
  <button type="button" onClick={onClick} className="px-1 text-sm font-bold text-muted-foreground underline">
    Skip
  </button>
);

function StateBadge({ text, onRestart }: { text: string; onRestart: () => void }) {
  return (
    <div className="fixed right-3 top-3 z-[70] flex items-center gap-2 rounded-full bg-neutral-950 px-3 py-1.5 font-mono text-xs text-white">
      {text}
      <button type="button" onClick={onRestart} className="flex items-center gap-1 rounded-full bg-fuchsia-500 px-2 py-0.5 font-bold">
        <RotateCcw className="size-3" /> Restart
      </button>
    </div>
  );
}

type VariantProps = { restart: () => void };

/* ---------- A: Grand tour, one walk through every page ---------- */

type GrandStep = { kind: "hello" } | { kind: "go"; page: number } | { kind: "spot"; page: number; spot: number } | { kind: "bye" };

const GRAND: GrandStep[] = [
  { kind: "hello" },
  ...PAGES.flatMap((page, p): GrandStep[] => [{ kind: "go", page: p }, ...page.spots.map((_, s) => ({ kind: "spot" as const, page: p, spot: s }))]),
  { kind: "bye" },
];

function GrandTour({ restart }: VariantProps) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(true);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const step = GRAND[index];
  const next = () => (index === GRAND.length - 1 ? setOpen(false) : setIndex(index + 1));

  // "Go" steps finish when the child arrives on the page, however they got there.
  const goPage = step.kind === "go" ? PAGES[step.page] : undefined;
  if (open && goPage && pathname === goPage.path) setIndex(index + 1);

  const badge = open ? `grand ${index + 1}/${GRAND.length} · ${step.kind}${"page" in step ? ` · ${PAGES[step.page].title}` : ""}` : "tour closed";

  let body: ReactNode = null;
  if (open && step.kind === "hello") {
    body = <Buddy icon="👋" title="Hi there!" text="Let's look around together." actions={<><SkipLink onClick={() => setOpen(false)} /><ElevatedButton text="LET'S GO!" onClick={next} /></>} />;
  } else if (open && step.kind === "bye") {
    body = <Buddy icon="🎉" title="You're ready!" text="Have fun signing!" actions={<><span /><ElevatedButton text="DONE" onClick={next} /></>} />;
  } else if (open && goPage) {
    body = (
      <Buddy
        selector={navSelector(goPage.nav)}
        blockPage={false}
        tap
        icon={<CartoonNavIcon name={goPage.nav} />}
        progress={{ at: PAGES.indexOf(goPage), of: PAGES.length }}
        title={goPage.nav === "Other" ? `Tap here, then ${goPage.title}!` : `Tap ${goPage.title}!`}
        text={goPage.summary}
        actions={<><SkipLink onClick={() => setOpen(false)} /><ElevatedButton text="TAKE ME" variant="secondary" onClick={() => navigate(goPage.path)} /></>}
      />
    );
  } else if (open && step.kind === "spot") {
    const page = PAGES[step.page];
    const spot = page.spots[step.spot];
    body = (
      <Buddy
        key={index}
        selector={spot.target}
        title={step.spot === 0 ? page.title : undefined}
        text={spot.text}
        extra={spot.extra}
        progress={{ at: step.page, of: PAGES.length }}
        actions={<><SkipLink onClick={() => setOpen(false)} /><ElevatedButton text="NEXT" onClick={next} /></>}
      />
    );
  }

  return (
    <>
      {body}
      <StateBadge text={badge} onRestart={restart} />
    </>
  );
}

/* ---------- B: First-visit hints, a short tour per page ---------- */

function PageHints({ restart }: VariantProps) {
  const { pathname } = useLocation();
  const [seen, setSeen] = useState<string[]>([]);
  const [spot, setSpot] = useState(0);
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setSpot(0);
  }

  const page = PAGES.find((item) => item.path === pathname);
  const showing = page && !seen.includes(page.path);
  const done = () => page && setSeen((list) => [...list, page.path]);
  const current = showing ? page.spots[spot] : undefined;
  const last = page ? spot === page.spots.length - 1 : false;

  return (
    <>
      {showing && current && (
        <Buddy
          key={`${pathname}-${spot}`}
          selector={current.target}
          title={spot === 0 ? page.title : undefined}
          text={current.text}
          extra={current.extra}
          actions={
            <>
              <span className="text-sm font-black text-muted-foreground">{spot + 1}/{page.spots.length}</span>
              <ElevatedButton text={last ? "GOT IT!" : "NEXT"} onClick={() => (last ? done() : setSpot(spot + 1))} />
            </>
          }
        />
      )}
      <StateBadge text={`seen: ${seen.map((path) => path.split("/").pop()).join(", ") || "none"}`} onRestart={restart} />
    </>
  );
}

/* ---------- C: Help picture book, child opens it from a "?" buddy button ---------- */

function HelpBook({ restart }: VariantProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const here = Math.max(0, PAGES.findIndex((item) => item.path === pathname));
  // Opens by itself the first time (on Home); afterwards only from the button.
  const [open, setOpen] = useState(pathname === "/student/home");
  const [index, setIndex] = useState(here);
  const page = PAGES[index];

  const openBook = () => {
    setIndex(here);
    setOpen(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={openBook}
        aria-label="Help"
        className="fixed bottom-24 right-3 z-40 flex items-center rounded-full border-4 border-hudyat-gold bg-white py-1 pl-1 pr-3 shadow-lg lg:bottom-6"
      >
        <Mascot className="size-14" />
        <span className="text-3xl font-black text-[#B87800]">?</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-amber-50/95 p-4">
          <div role="dialog" aria-live="polite" className="relative w-full max-w-lg rounded-[2rem] border-4 border-hudyat-gold bg-white p-6 text-center font-body shadow-[0_8px_0_#e6c17a]">
            <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="absolute right-3 top-3 rounded-full bg-amber-100 p-2 text-amber-700">
              <X className="size-6" />
            </button>
            <div className="flex items-end justify-center gap-2">
              <span className="size-32"><CartoonNavIcon name={page.nav} /></span>
              <Mascot className="size-20" mood={index === here ? "cheer" : "talk"} />
            </div>
            <h2 className="mt-3 text-4xl font-black text-[#3C3C3C]">{page.title}</h2>
            <p className="mt-2 text-xl font-bold text-muted-foreground">{page.summary}</p>
            {page.spots.map((spot) => spot.extra && <div key={spot.text}>{spot.extra}</div>)}
            {index === here ? (
              <p className="mt-5 rounded-2xl bg-[#FFEFC2] py-3 text-lg font-black text-[#6B4A00]">You are here! ⭐</p>
            ) : (
              <ElevatedButton
                size="lg"
                className="mt-5"
                text="GO THERE"
                onClick={() => {
                  setOpen(false);
                  navigate(page.path);
                }}
              />
            )}
            <div className="mt-5 flex items-center justify-between">
              <button type="button" onClick={() => setIndex(Math.max(0, index - 1))} disabled={index === 0} aria-label="Back" className="flex size-14 items-center justify-center rounded-full bg-amber-100 text-amber-700 disabled:opacity-30">
                <ChevronLeft className="size-8" />
              </button>
              <div className="flex gap-1.5" aria-hidden="true">
                {PAGES.map((item, i) => (
                  <span key={item.path} className={`h-2.5 rounded-full transition-all ${i === index ? "w-6 bg-hudyat-gold" : "w-2.5 bg-amber-200"}`} />
                ))}
              </div>
              <button type="button" onClick={() => setIndex(Math.min(PAGES.length - 1, index + 1))} disabled={index === PAGES.length - 1} aria-label="Next" className="flex size-14 items-center justify-center rounded-full bg-hudyat-gold text-white disabled:opacity-30">
                <ChevronRight className="size-8" />
              </button>
            </div>
          </div>
        </div>
      )}
      <StateBadge text={`book ${open ? `open · ${page.title}` : "closed"} · here: ${PAGES[here].title}`} onRestart={restart} />
    </>
  );
}

/* ---------- Switcher target ---------- */

const VARIANTS: Record<string, (props: VariantProps) => ReactNode> = {
  "tour-grand": GrandTour,
  "tour-pages": PageHints,
  "tour-book": HelpBook,
};

export function TourPrototype({ variant }: { variant: string }) {
  const [run, setRun] = useState(0);
  const Variant = VARIANTS[variant];
  return (
    <>
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          .tour-glow { animation: tour-glow 1.8s ease-out infinite; }
          .tour-tap { animation: tour-tap 1.2s ease-out infinite; }
          .tour-press { animation: tour-press 1.2s ease-in-out infinite; }
          .tour-pop { animation: tour-pop .35s cubic-bezier(.34,1.56,.64,1) both; }
        }
        @keyframes tour-glow { 0% { box-shadow: 0 0 0 0 #FFC145cc; } 100% { box-shadow: 0 0 0 18px #FFC14500; } }
        @keyframes tour-tap { 0% { transform: scale(.4); opacity: 1; } 100% { transform: scale(1.4); opacity: 0; } }
        @keyframes tour-press { 0%,100% { transform: translate(0,0); } 45% { transform: translate(-3px,-3px) scale(.9); } }
        @keyframes tour-pop { from { opacity: 0; scale: .85; } to { opacity: 1; scale: 1; } }
      `}</style>
      {Variant && <Variant key={`${variant}-${run}`} restart={() => setRun((n) => n + 1)} />}
    </>
  );
}
