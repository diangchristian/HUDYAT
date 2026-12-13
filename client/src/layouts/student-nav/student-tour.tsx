/*
 * First-time tour of the student pages: one guided walk (Home → Learn → Practice →
 * Quiz → My Progress → Settings). The screen dims, the feature being explained stays
 * clear with a glowing outline, and a speech bubble says what it does. It starts on
 * Home until finished (no Skip: every new learner sees each page); Settings has a button to replay it.
 * LessonTour is a shorter one for the first lesson a child opens, with the same bubbles.
 */
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Pointer } from "lucide-react";
import { useLocation, useNavigate } from "react-router";

import ElevatedButton from "@/components/ui/elavated-button";
import { useCurrentUser } from "@/hooks/use-current-user";
import { placeBubble } from "@/lib/tour-placement";
import { STEPS as LESSON_STEPS, STEP_META } from "@/pages/student/category-learn/step-meta";
import CartoonNavIcon from "./cartoon-nav-icon";
import "./student-tour.css";

const HOME = "/student/home";

type Spot = { target?: string; text: string; extra?: ReactNode };
type Page = { nav: string; path: string; title: string; summary: string; spots: Spot[] };

function LessonSteps() {
  return (
    <div className="mt-3 grid grid-cols-4 gap-1 text-center">
      {LESSON_STEPS.map((step, i) => {
        const { label, icon: Icon, solid } = STEP_META[step];
        return (
          <div key={step} className="flex flex-col items-center gap-1">
            <span className={`flex size-11 items-center justify-center rounded-full ${solid}`}>
              <Icon aria-hidden="true" className="size-6" />
            </span>
            <span className="text-xs font-black leading-tight text-[#3C3C3C]">{i + 1}. {label}</span>
          </div>
        );
      })}
    </div>
  );
}

// `nav` is the data-nav-name of the sidebar/bottom-nav item; Settings lives under "Other".
const PAGES: Page[] = [
  {
    nav: "Home", path: HOME, title: "Home", summary: "Your lesson for today is here.",
    spots: [
      { target: "home-today", text: "Tap here to start today's lesson." },
      { target: "home-modes", text: "Learn, practice, or play a quiz." },
      { target: "home-stickers", text: "Finish a lesson. Get a sticker!" },
    ],
  },
  {
    nav: "Learn", path: "/student/learn", title: "Learn", summary: "Learn new signs, step by step.",
    spots: [
      { target: "learn-lessons", text: "Pick a lesson to learn new signs." },
      { text: "Every sign has 4 steps.", extra: <LessonSteps /> },
    ],
  },
  {
    nav: "Practice", path: "/student/practice", title: "Practice", summary: "Sign with your camera. Play again and again!",
    spots: [{ target: "practice-lessons", text: "Pick a lesson. Sign with your camera!" }],
  },
  {
    nav: "Assessment", path: "/student/assessment", title: "Quiz", summary: "Play a quiz. Get stars!",
    spots: [
      { target: "quiz-list", text: "Finish a lesson first. Then play its quiz!" },
      { text: "Pass the quiz. Then show the signs from memory!" },
    ],
  },
  {
    nav: "My Progress", path: "/student/progress", title: "My Progress", summary: "See how far you got.",
    spots: [{ target: "progress-list", text: "See how far you got in each lesson." }],
  },
  {
    nav: "Other", path: "/student/settings", title: "Settings", summary: "Pick your face and change your password.",
    spots: [{ target: "settings-avatar", text: "Pick a face you like!" }],
  },
];

type Step = { kind: "hello" } | { kind: "bye" } | { kind: "go"; page: number } | { kind: "spot"; page: number; spot: number };

const TOUR: Step[] = [
  { kind: "hello" },
  ...PAGES.flatMap((page, p): Step[] => [{ kind: "go", page: p }, ...page.spots.map((_, spot) => ({ kind: "spot" as const, page: p, spot }))]),
  { kind: "bye" },
];

const doneKey = (userId: string) => `hudyat-tour-done:${userId}`;
const lessonDoneKey = (userId: string) => `hudyat-lesson-tour-done:${userId}`;

// Desktop sidebar and phone bottom nav both render every link; only one is visible.
const findVisible = (selector: string) =>
  [...document.querySelectorAll<HTMLElement>(selector)].find((el) => el.getClientRects().length > 0);

type Target = { rect: DOMRect; radius: number };

/** Follows the target's box. Polled each frame: it covers scrolling, resizing and pages still loading. */
function useTarget(selector?: string): Target | null {
  const [target, setTarget] = useState<Target | null>(null);
  useEffect(() => {
    if (!selector) return;
    let frame = 0;
    let last = "";
    let scrolled = false;
    const tick = () => {
      const el = findVisible(selector);
      const rect = el?.getBoundingClientRect();
      if (el && rect && !scrolled && !el.closest(".student-nav-bottom, .student-nav-sidebar")) {
        scrolled = true;
        el.scrollIntoView({ block: rect.height > innerHeight * 0.45 ? "start" : "center", behavior: "smooth" });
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
  return selector ? target : null;
}

const PAD = 10;
const EDGE = 6;
const DIM = "rgba(30, 22, 8, 0.7)";

/** The highlighted area: the target plus padding, kept on screen. */
const holeOf = (rect: DOMRect) => ({
  left: Math.max(rect.left - PAD, EDGE),
  top: Math.max(rect.top - PAD, EDGE),
  right: Math.min(rect.right + PAD, innerWidth - EDGE),
  bottom: Math.min(rect.bottom + PAD, innerHeight - EDGE),
});

/** Clear, glowing hole around the target; everything else is dimmed. */
function Highlight({ rect, radius, tap }: Target & { tap: boolean }) {
  const { left, top, right, bottom } = holeOf(rect);
  return (
    <div
      className="pointer-events-none fixed transition-all duration-300 ease-out"
      style={{ left, top, width: right - left, height: bottom - top, borderRadius: radius + PAD, boxShadow: `0 0 0 9999px ${DIM}` }}
    >
      <div className="absolute inset-0 rounded-[inherit] border-4 border-hudyat-gold shadow-[0_0_0_3px_white]" />
      <div className="tour-glow absolute inset-0 rounded-[inherit]" />
      {tap && (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" aria-hidden="true">
          <span className="tour-tap absolute -left-8 -top-8 size-16 rounded-full border-4 border-white" />
          <span className="tour-tap absolute -left-8 -top-8 size-16 rounded-full border-4 border-white [animation-delay:0.6s]" />
          <Pointer className="tour-press relative left-2 top-3 size-10 fill-white text-[#3C3C3C] drop-shadow" strokeWidth={2} />
        </div>
      )}
    </div>
  );
}

type BubbleProps = {
  selector?: string;
  icon?: ReactNode;
  title?: string;
  text: string;
  extra?: ReactNode;
  actions: ReactNode;
  progress?: number;
  /** Nav steps: tapping the highlighted link calls this. Every other tap is blocked. */
  onTap?: () => void;
};

function Bubble({ selector, icon, title, text, extra, actions, progress, onTap }: BubbleProps) {
  const target = useTarget(selector);
  const [height, setHeight] = useState(240);
  // Measured so the bubble is never placed partly off screen (which would hide NEXT / Skip).
  const measure = useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    const observer = new ResizeObserver(() => setHeight(el.offsetHeight));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const width = Math.min(352, innerWidth - 24);
  const { side, style, tailX } = placeBubble(target?.rect ?? null, { width: innerWidth, height: innerHeight }, width, height);
  const tap = Boolean(onTap);
  const centered = side === "center";
  const tail = "absolute size-5 rotate-45 border-hudyat-gold bg-white";

  return (
    <div
      className="fixed inset-0 z-50"
      onClick={(event) => {
        if (!onTap || !target) return;
        const hole = holeOf(target.rect);
        const { clientX: x, clientY: y } = event;
        if (x >= hole.left && x <= hole.right && y >= hole.top && y <= hole.bottom) onTap();
      }}
    >
      {target ? <Highlight {...target} tap={tap} /> : <div className="fixed inset-0" style={{ background: DIM }} />}
      <div
        ref={measure}
        role="dialog"
        aria-modal="true"
        aria-live="polite"
        aria-label={title ?? text}
        className="tour-pop pointer-events-auto fixed rounded-3xl border-4 border-hudyat-gold bg-white p-4 font-body shadow-[0_6px_0_#d9a93a] transition-[left,top,bottom] duration-300"
        style={{ ...style, width }}
      >
        {side === "above" && <span className={`${tail} -bottom-3 -ml-2.5 border-b-4 border-r-4`} style={{ left: tailX }} />}
        {side === "below" && <span className={`${tail} -top-3 -ml-2.5 border-l-4 border-t-4`} style={{ left: tailX }} />}
        {side === "right" && <span className={`${tail} -left-3 top-1/2 -mt-2.5 border-b-4 border-l-4`} />}

        <div className={`flex gap-3 ${centered ? "flex-col items-center text-center" : "items-center"}`}>
          {icon && (
            <span aria-hidden="true" className={`flex shrink-0 items-center justify-center ${centered ? "size-24 text-7xl" : "size-14"}`}>
              {icon}
            </span>
          )}
          <div className="min-w-0">
            {title && <p className="text-2xl font-black leading-tight text-[#3C3C3C]">{title}</p>}
            <p className="mt-0.5 text-lg font-bold leading-snug text-[#5A5A5A]">{text}</p>
          </div>
        </div>
        {extra}
        <div className="mt-4 flex items-center justify-between gap-2">{actions}</div>
        {progress !== undefined && (
          <div className="mt-3 flex justify-center gap-1.5" aria-hidden="true">
            {PAGES.map((page, i) => (
              <span
                key={page.path}
                className={`h-2 rounded-full transition-all ${i === progress ? "w-6 bg-hudyat-gold" : i < progress ? "w-2 bg-hudyat-gold/60" : "w-2 bg-amber-100"}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function StudentTour() {
  const { data: user } = useCurrentUser();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [index, setIndex] = useState<number | null>(null);

  if (!user) return null;
  const key = doneKey(user.id);

  if (index === null) {
    // Starts on Home until finished; the Settings replay button clears the flag.
    if (pathname === HOME && !localStorage.getItem(key)) setIndex(0);
    return null;
  }

  const step = TOUR[index];
  const close = () => {
    localStorage.setItem(key, "1");
    setIndex(null);
  };
  const next = () => (index === TOUR.length - 1 ? close() : setIndex(index + 1));
  // No Skip: it shows once, so a new learner walks through every page. Keeps NEXT on the right.
  const spacer = <span />;

  if (step.kind === "hello") {
    return <Bubble icon="👋" title="Hi there!" text="Let's look around together." actions={<>{spacer}<ElevatedButton text="LET'S GO!" onClick={next} /></>} />;
  }
  if (step.kind === "bye") {
    return <Bubble icon="🎉" title="You're ready!" text="Have fun signing!" actions={<><span /><ElevatedButton text="DONE" onClick={next} /></>} />;
  }

  const page = PAGES[step.page];
  if (step.kind === "go") {
    // Moves on when the child arrives, whether by the real link or the button.
    if (pathname === page.path) {
      setIndex(index + 1);
      return null;
    }
    return (
      <Bubble
        selector={`.student-nav-sidebar [data-nav-name="${page.nav}"], .student-nav-bottom [data-nav-name="${page.nav}"]`}
        // Goes straight to the page, even for Settings under "Other", so no menu opens under the dim.
        onTap={() => navigate(page.path)}
        icon={<CartoonNavIcon name={page.nav} />}
        title={page.nav === "Other" ? `Tap here for ${page.title}!` : `Tap ${page.title}!`}
        text={page.summary}
        progress={step.page}
        actions={<>{spacer}<ElevatedButton text="TAKE ME" variant="secondary" onClick={() => navigate(page.path)} /></>}
      />
    );
  }

  const spot = page.spots[step.spot];
  return (
    <Bubble
      key={index}
      selector={spot.target && `[data-tour="${spot.target}"]`}
      title={step.spot === 0 ? page.title : undefined}
      text={spot.text}
      extra={spot.extra}
      progress={step.page}
      actions={<>{spacer}<ElevatedButton text="NEXT" onClick={next} /></>}
    />
  );
}

// The lesson screen's parts, marked with data-tour in learn-session.tsx.
const LESSON_SPOTS: Spot[] = [
  { target: "lesson-trail", text: "This is your sign trail. Each new sign is a stop on the way." },
  { target: "lesson-steps", text: "Every sign has 4 steps. Tap a step to go back to it.", extra: <LessonSteps /> },
  { target: "lesson-next", text: "Tap NEXT to go on. On Try, show the sign to your camera!" },
];

/** First time a child opens any lesson: hello, then the trail, the steps and NEXT. */
export function LessonTour() {
  const { data: user } = useCurrentUser();
  const [index, setIndex] = useState<number | null>(null);

  if (!user) return null;
  const key = lessonDoneKey(user.id);
  if (index === null) {
    if (!localStorage.getItem(key)) setIndex(0);
    return null;
  }

  const close = () => {
    localStorage.setItem(key, "1");
    setIndex(null);
  };
  const skip = (
    <button type="button" onClick={close} className="min-h-11 px-1 text-sm font-bold text-muted-foreground underline">
      Skip
    </button>
  );

  if (index === 0) {
    return <Bubble icon="📖" title="Your first lesson!" text="Let me show you how it works." actions={<>{skip}<ElevatedButton text="SHOW ME" onClick={() => setIndex(1)} /></>} />;
  }
  const spot = LESSON_SPOTS[index - 1];
  const last = index === LESSON_SPOTS.length;
  return (
    <Bubble
      key={index}
      selector={`[data-tour="${spot.target}"]`}
      text={spot.text}
      extra={spot.extra}
      actions={<>{last ? <span /> : skip}<ElevatedButton text={last ? "LET'S START!" : "NEXT"} onClick={() => (last ? close() : setIndex(index + 1))} /></>}
    />
  );
}

/** Settings button: clears the "seen" flag and goes Home, where the tour starts again. */
export function ReplayTourButton() {
  const { data: user } = useCurrentUser();
  const navigate = useNavigate();
  return (
    <ElevatedButton
      text="SHOW ME AROUND"
      variant="secondary"
      onClick={() => {
        if (user) {
          localStorage.removeItem(doneKey(user.id));
          localStorage.removeItem(lessonDoneKey(user.id));
        }
        navigate(HOME);
      }}
    />
  );
}
