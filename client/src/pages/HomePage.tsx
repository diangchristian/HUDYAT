/*
 * Landing page: a classroom full of lesson characters, then sections joined by
 * wavy edges (cream → blue → white → gold → sky → sand → blue → cream).
 * Elements marked with `rv()` animate in as they scroll into view (home-page.css).
 * Accounts are teacher-issued, so every call to action points to log in.
 */
import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router";
import { BarChart3, Camera, ClipboardList, Eye, Hand, Star, Trophy } from "lucide-react";

import ElevatedButton from "@/components/ui/elavated-button";
import { CATEGORIES } from "@/components/common/categories.constants";
import { PALETTE } from "@/components/common/learn-card/characters";
import { ClassicLessonCharacter as LessonCharacter } from "@/components/common/learn-card/characters-classic";
import { WorldStage } from "@/components/common/learn-card/worlds";
import { cn } from "@/lib/utils";
import "@/components/common/learn-card/learn-card.css";
import "./home-page.css";

// Hudyat palette (see --hudyat-gold / --hudyat-blue in index.css) plus warm neutrals.
const CREAM = "#FFF8E8";
const BLUE = "#0077CE";
const PAPER = "#FFFDF7";
const GOLD = "#FFC145";
const SKYLIGHT = "#E8F4FD";
const SAND = "#FFD98A";

const color = (title: string) => CATEGORIES.find((c) => c.title === title)!.color;

/* ── Scroll reveal ─────────────────────────────────────
 * Mark an element with `rv(kind, delay)`; it animates in once it scrolls into
 * view. Kinds live in home-page.css: up, pop, left, right, drop, fly, rise, ride.
 * Keyframes use `transform`, which stacks with Tailwind v4's rotate-/translate-
 * utilities (separate properties), so tilted frames keep their tilt.
 */
type Reveal = "up" | "pop" | "left" | "right" | "drop" | "fly" | "rise" | "ride";
const rv = (kind: Reveal, d = 0) => ({ "data-reveal": kind, style: { "--d": `${d}s` } as React.CSSProperties });

function useReveal() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.setAttribute("data-shown", "");
          io.unobserve(e.target);
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );
    root.current?.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return root;
}

/* ── Shared bits ─────────────────────────────────────────── */

// Chunky outlined "sticker" heading: white on blue/gold sections, gold on light ones.
const TITLE_TONES = {
  light: "text-white [-webkit-text-stroke:7px_#003E6B] [paint-order:stroke_fill] [text-shadow:0_5px_0_#003E6B]",
  gold: "text-[#FFC145] [-webkit-text-stroke:7px_#6B4400] [paint-order:stroke_fill] [text-shadow:0_5px_0_#6B4400]",
  solid: "text-[#0077CE] [text-shadow:0_3px_0_#CFE6F8]",
};

function Title({ as: Tag = "h2", tone = "light", d = 0, className, children }: { as?: "h1" | "h2" | "h3"; tone?: keyof typeof TITLE_TONES; d?: number; className?: string; children: React.ReactNode }) {
  return (
    <Tag
      {...rv("up", d)}
      className={cn(
        "font-body font-black leading-[1.1] tracking-tight",
        TITLE_TONES[tone],
        className,
      )}
    >
      {children}
    </Tag>
  );
}

// Wavy edge between two sections: `fill` is the next section's colour.
const Wave = ({ fill, flip, className }: { fill: string; flip?: boolean; className?: string }) => (
  <svg viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true" className={cn("block h-12 w-full sm:h-20", flip && "rotate-180", className)}>
    <path d="M0 50 C240 0 480 0 720 40 S1200 90 1440 30 V90 H0z" fill={fill} />
  </svg>
);

const Cloud = ({ className }: { className?: string }) => (
  <span
    aria-hidden="true"
    className={cn("absolute h-9 w-28 rounded-full bg-white shadow-[22px_-14px_0_-2px_#fff,-18px_-8px_0_-6px_#fff,0_6px_0_#DCEFF5]", className)}
  />
);

// Paper cut-out (letter, number, heart, star) swinging on a string from the top of the hero.
const HangingCard = ({ left, drop, delay, label, bg, tilt, d }: { left: string; drop: number; delay: number; label: string; bg: string; tilt: string; d: number }) => (
  <span aria-hidden="true" className="hp-swing absolute top-0 hidden flex-col items-center md:flex" style={{ left, animationDelay: `${delay}s` }}>
    <span className="block w-px bg-[#B7791F]/60" style={{ height: drop }} />
    <span
      data-reveal="drop"
      className={cn("grid size-14 place-items-center rounded-2xl font-body text-3xl font-black text-white shadow-[0_5px_0_#0002]", tilt)}
      style={{ background: bg, "--d": `${d}s` } as React.CSSProperties}
    >
      {label}
    </span>
  </span>
);

const Sparkle = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 40 40" aria-hidden="true" className={cn("lc-twinkle absolute w-10", className)}>
    <path d="M20 2 C22 14 26 18 38 20 C26 22 22 26 20 38 C18 26 14 22 2 20 C14 18 18 14 20 2z" fill="#FFC145" stroke="#B7791F" strokeWidth={2} strokeLinejoin="round" />
  </svg>
);

const Start = ({ className }: { className?: string }) => (
  <NavLink to="/login">
    <ElevatedButton text="START LEARNING" size="lg" className={cn("px-12", className)} />
  </NavLink>
);

// Scale a fixed-size scene to the box's width (and height, when given); never below `min`, cropping the sides instead.
function useFit(width: number, min: number, height?: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width: w, height: h } = e.contentRect;
      setZoom(Math.max(Math.min(w / width, height && h ? h / height : Infinity), min));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [width, min, height]);
  return { ref, zoom };
}

// Absolutely placed piece of a fixed-size scene.
const At = ({ x, y, w, h, className, children, style, reveal, d = 0 }: { x: number; y: number; w?: number; h?: number; className?: string; children?: React.ReactNode; style?: React.CSSProperties; reveal?: Reveal; d?: number }) => (
  <div
    data-reveal={reveal}
    className={cn("absolute", className)}
    style={{ left: x, top: y, width: w, height: h, "--d": `${d}s`, ...style } as React.CSSProperties}
  >
    {children}
  </div>
);

const B = ({ title, x, y, size, flip, reveal = "pop", d = 0 }: { title: string; x: number; y: number; size: number; flip?: boolean; reveal?: Reveal; d?: number }) => (
  <At x={x} y={y} w={size} h={size} className="group" reveal={reveal} d={d}>
    <LessonCharacter title={title} color={color(title)} className={cn("size-full", flip && "-scale-x-100")} />
  </At>
);

function Stage({ title, className }: { title: string; className?: string }) {
  return (
    <div className={cn("relative flex items-end justify-center overflow-hidden", className)}>
      <WorldStage title={title} p={PALETTE[color(title)]} locked={false} />
      <span className="lc-shadow absolute bottom-3 h-3 w-24 rounded-[50%] bg-black/20" />
      <LessonCharacter title={title} color={color(title)} className="relative mb-2 size-32" />
    </div>
  );
}

/* ── Hero classroom (drawn at 1200×480, fitted to the screen) ───────── */

function Classroom() {
  const { ref, zoom } = useFit(1200, 0.62, 480);
  const floor = 88 * zoom;
  return (
    // Fills what's left of the first screen; the floor band runs past the scene's sides on wide screens.
    <div
      ref={ref}
      className="absolute inset-0 flex items-end justify-center overflow-hidden"
      style={{ background: `linear-gradient(transparent calc(100% - ${floor}px), #F2CC94 0 calc(100% - ${floor - 6 * zoom}px), #E8B878 0)` }}
    >
      <div className="relative shrink-0" style={{ width: 1200, height: 480, zoom }} aria-hidden="true">
        {/* floor + rugs */}
        <At x={0} y={392} w={1200} h={88} className="bg-[#E8B878] shadow-[inset_0_6px_0_#F2CC94]" />
        <At x={40} y={398} w={470} h={52} className="rounded-[50%] bg-[#CFE6F8]" />
        <At x={560} y={402} w={600} h={50} className="rounded-[50%] bg-[#CFE6F8]" />

        {/* window with a hill view and a gold curtain */}
        <At x={22} y={58} w={200} h={250} className="overflow-hidden rounded-md border-[10px] border-[#F2B35E] bg-[linear-gradient(#BDEBFF,#E9F9FF)]">
          <span className="absolute -bottom-6 -left-6 h-20 w-40 rounded-[50%] bg-[#8CCB4E]" />
          <span className="absolute -bottom-8 left-16 h-20 w-44 rounded-[50%] bg-[#6DB33F]" />
          <span className="absolute left-1/2 top-0 h-full w-2 -translate-x-1/2 bg-[#F2B35E]" />
          <span className="absolute left-4 top-6 h-5 w-14 rounded-full bg-white" />
        </At>
        <At x={8} y={44} w={246} h={10} className="rounded-full bg-[#C98A4B]" />
        <At x={196} y={52} w={62} h={300} className="rounded-b-[28px] bg-[#FFC145] shadow-[inset_-10px_0_0_#F0A92B]">
          <span className="absolute inset-x-0 top-36 h-6 bg-[#F0A92B]" />
        </At>

        {/* chalkboard */}
        <At x={330} y={70} w={230} h={136} className="rounded-xl border-[9px] border-[#C98A4B] bg-[#3E5C76] font-body">
          <span className="absolute left-5 top-5 text-4xl font-black italic text-white/90 [transform:rotate(-6deg)]">Kumusta!</span>
          <span className="absolute bottom-3 right-5 text-xl font-black text-[#FFC145]">A b C</span>
        </At>
        <At x={322} y={208} w={246} h={12} className="rounded-full bg-[#C98A4B]" />

        {/* sun clock */}
        <At x={680} y={46} w={136} h={136}>
          <span className="lc-sun absolute inset-0 rounded-full" style={{ background: "repeating-conic-gradient(#FFB020 0 15deg, transparent 15deg 30deg)" }} />
          <span className="absolute inset-[22px] rounded-full border-[6px] border-[#F59E0B] bg-[#FFE27A]">
            <span className="absolute left-1/2 top-1/2 h-9 w-1.5 origin-bottom -translate-x-1/2 -translate-y-full rotate-[20deg] rounded-full bg-[#7C4A12]" />
            <span className="absolute left-1/2 top-1/2 h-6 w-1.5 origin-bottom -translate-x-1/2 -translate-y-full rotate-[110deg] rounded-full bg-[#7C4A12]" />
          </span>
        </At>

        {/* shelf with a trophy, ball and plant, bunting underneath */}
        <At x={950} y={150} w={230} h={12} className="rounded-full bg-[#C98A4B]" />
        <At x={968} y={102} w={50} h={50}>
          <Trophy className="size-full fill-[#FFC145] text-[#B7791F]" strokeWidth={1.6} />
        </At>
        <At x={1040} y={118} w={32} h={32} className="rounded-full bg-[#FF86D0] shadow-[inset_-5px_-5px_0_#C2549A]" />
        <At x={1100} y={110} w={34} h={40}>
          <span className="absolute bottom-0 left-1 h-4 w-8 rounded-b-md bg-[#E07B39]" />
          <span className="absolute bottom-4 left-0 h-6 w-4 rounded-full bg-[#4CAF50] [transform:rotate(-30deg)]" />
          <span className="absolute bottom-4 right-0 h-7 w-4 rounded-full bg-[#2F8F3A] [transform:rotate(30deg)]" />
        </At>
        <svg className="absolute" style={{ left: 960, top: 162 }} width={220} height={40} viewBox="0 0 220 40">
          <path d="M0 2 Q110 34 220 2" fill="none" stroke="#7C4A12" strokeWidth={2} />
          {["#FF4B4B", "#FFC145", "#58CC02", "#1CB0F6", "#CE82FF", "#FF9600", "#FF4B4B"].map((f, i) => {
            const x = 14 + i * 30;
            const y = 2 + 32 * (1 - ((x - 110) / 110) ** 2) * 0.5;
            return <path key={i} d={`M${x - 9} ${y} L${x + 9} ${y} L${x} ${y + 18}z`} fill={f} />;
          })}
        </svg>

        {/* furniture */}
        <At x={580} y={276} w={196} h={124} className="rounded-xl bg-[#E8A25A] shadow-[inset_0_-8px_0_#C98A4B]">
          <span className="absolute inset-x-3 top-[58px] h-2 bg-[#C98A4B]" />
          <span className="absolute left-4 top-3 flex h-11 gap-1">
            {["#FF6B5B", "#1CB0F6", "#58CC02", "#FFC145"].map((c, i) => (
              <span key={c} className="w-4 rounded-sm" style={{ background: c, height: 30 + (i % 2) * 14 }} />
            ))}
          </span>
          <span className="absolute right-4 top-4 h-9 w-16 rounded-md bg-[#FFE27A]" />
        </At>
        <At x={912} y={232} w={92} h={170}>
          <span className="absolute left-1/2 top-0 h-full w-2 -translate-x-1/2 rotate-[8deg] bg-[#C98A4B]" />
          <span className="absolute left-0 top-6 grid size-[88px] place-items-center rounded-md border-4 border-[#E5E7EB] bg-white">
            <Hand className="size-12 rotate-[-12deg] fill-[#CE82FF] text-[#7E22CE]" strokeWidth={1.8} />
          </span>
        </At>
        <At x={1010} y={344} w={168} h={70} className="rounded-[50%_50%_40%_40%] bg-[#FF86D0] shadow-[inset_-12px_-10px_0_#E05FAF]" />
        <B title="Alphabet" x={188} y={250} size={118} d={0.72} />
        <At x={136} y={338} w={208} h={18} className="rounded-full bg-[#C084FC] shadow-[inset_0_-5px_0_#9B5DE5]" />
        <At x={152} y={354} w={10} h={46} className="rounded-full bg-[#9B5DE5]" />
        <At x={318} y={354} w={10} h={46} className="rounded-full bg-[#9B5DE5]" />
        {[["A", "#FF6B5B", 140], ["B", "#1CB0F6", 308], ["C", "#58CC02", 308]].map(([ch, bg, x], i) => (
          <At key={ch} x={Number(x)} y={i === 2 ? 282 : 310} w={30} h={28} className="grid place-items-center rounded-md font-body text-lg font-black text-white shadow-[inset_-3px_-3px_0_#0002]" style={{ background: String(bg) }}>
            {ch}
          </At>
        ))}

        {/* the characters at play */}
        <B title="Greetings" x={4} y={272} size={122} d={0.60} />
        <B title="Calendar" x={344} y={280} size={110} d={0.84} />
        <B title="Shapes" x={466} y={300} size={100} d={0.96} />
        <B title="Word Concepts" x={634} y={290} size={108} d={1.08} />
        <B title="Colors" x={786} y={282} size={114} d={1.20} />
        <B title="WH Questions" x={1030} y={240} size={130} d={1.32} />
        <B title="Numbers" x={846} y={20} size={112} reveal="fly" d={1.2} />

        {/* floor toys */}
        <At x={560} y={412} w={0} h={0} className="border-x-[14px] border-b-[26px] border-x-transparent border-b-[#CE82FF]" />
        <At x={970} y={416} w={44} h={18} className="rounded-full bg-[#1CB0F6]" />
        <At x={360} y={420} w={18} h={18} className="rounded-full bg-[#58CC02]" />
        <At x={380} y={424} w={14} h={14} className="rounded-full bg-[#1CB0F6]" />
      </div>
    </div>
  );
}

/* ── Sections ────────────────────────────────────────────── */

const NAV = [
  ["How it works", "#how"],
  ["Worlds", "#worlds"],
  ["For teachers", "#teachers"],
];

function Brand() {
  return (
    <span className="flex items-center gap-2">
      <img src="/hudyat-icon.svg" alt="" className="size-9" />
      <span className="font-body text-2xl font-black tracking-wide text-gray-900">HUDYAT</span>
    </span>
  );
}

function Hero() {
  return (
    <section className="relative flex flex-col overflow-hidden md:min-h-svh" style={{ background: `linear-gradient(${CREAM}, #FFEFC7)` }}>
      <HangingCard left="22%" drop={90} delay={0} label="A" d={0.5} bg={BLUE} tilt="rotate-[-6deg]" />
      <HangingCard left="32%" drop={150} delay={-1.5} label="♥" d={0.65} bg="#FF6B5B" tilt="rotate-[5deg]" />
      <HangingCard left="70%" drop={130} delay={-0.8} label="1" d={0.8} bg="#58CC02" tilt="rotate-[-4deg]" />
      <HangingCard left="80%" drop={80} delay={-2.2} label="★" d={0.95} bg={GOLD} tilt="rotate-[7deg]" />
      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Brand />
        <nav className="hidden items-center gap-6 text-sm font-extrabold text-gray-800 md:flex">
          {NAV.map(([label, href]) => (
            <a key={href} href={href} className="hover:underline">{label}</a>
          ))}
        </nav>
        <NavLink to="/login">
          <ElevatedButton text="LOG IN" variant="secondary" />
        </NavLink>
      </header>
      <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center gap-4 px-4 pt-6 text-center sm:pt-10">
        <Title as="h1" tone="gold" className="text-4xl sm:text-6xl">
          Little Hands,
          <br />
          Big Words!
        </Title>
        <p {...rv("up", 0.15)} className="max-w-xl text-base font-bold text-gray-700 sm:text-lg">
          Learn Filipino Sign Language with bite-sized lessons, camera practice and fun quizzes, made for young learners.
        </p>
        <div {...rv("pop", 0.3)}>
          <Start />
        </div>
      </div>
      <div className="relative mt-4 min-h-[298px] flex-1">
        <Classroom />
      </div>
    </section>
  );
}

const POINTS = [
  { icon: Eye, text: "Watch: every sign comes with a clear picture and video." },
  { icon: Camera, text: "Try: your camera checks your sign right away." },
  { icon: Star, text: "Win: fun quizzes turn practice into stars." },
];

function MadeForHands() {
  return (
    <section id="how" className="relative overflow-hidden" style={{ background: BLUE }}>
      <Sparkle className="left-[6%] top-10" />
      <Sparkle className="right-[8%] top-16 hidden w-7 sm:block" />
      <div className="mx-auto grid max-w-6xl items-center gap-16 px-4 pb-24 pt-20 sm:px-6 md:grid-cols-2">
        <div className="relative mx-auto mb-24 w-full max-w-md md:mb-0">
          <div {...rv("pop")} className="rotate-[-3deg] rounded-[28px] bg-[#FFC145] p-3 shadow-[0_10px_0_#004F8A]">
            <img src="/hero_img.webp" width={1200} height={669} loading="lazy" decoding="async" alt="A student practising Filipino Sign Language" className="aspect-[4/3] w-full rounded-[20px] object-cover" />
          </div>
          <div {...rv("left", 0.35)} className="group absolute -bottom-24 left-0 size-24 sm:-bottom-20 sm:-left-20 sm:size-32">
            <LessonCharacter title="Greetings" color={color("Greetings")} className="size-full" />
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <Title d={0.5} className="text-3xl sm:text-4xl">Learning made for little hands</Title>
          <p {...rv("up", 0.65)} className="font-semibold text-white/95">
            Short lessons, big pictures and lots of play. Every world teaches a handful of signs, one step at a time.
          </p>
          <ul className="flex flex-col gap-3">
            {POINTS.map((p, i) => (
              <li key={p.text} {...rv("up", 0.8 + i * 0.18)} className="flex items-start gap-3 font-bold text-white">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/25">
                  <p.icon aria-hidden="true" className="size-5" strokeWidth={2.6} />
                </span>
                <span className="pt-1.5">{p.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Polaroid({ title, tilt, children }: { title: string; tilt: string; children?: React.ReactNode }) {
  return (
    <div {...rv("pop")} className="relative mx-auto w-full max-w-sm">
      <div className={cn("group rounded-md bg-white p-3 pb-10 shadow-[0_12px_30px_#0002]", tilt)}>
        <Stage title={title} className="h-52 rounded-sm" />
        <span className="absolute bottom-3 left-0 w-full text-center font-body text-lg font-black text-gray-500">{title}</span>
      </div>
      <span className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-[-4deg] bg-[#FFE27A]/80" />
      {children}
    </div>
  );
}

function Features() {
  return (
    <section style={{ background: PAPER }}>
      <div className="mx-auto flex max-w-6xl flex-col gap-20 px-4 py-20 sm:px-6">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <Polaroid title="Alphabet" tilt="rotate-[-3deg]">
            <span className="absolute -bottom-6 -right-4 flex gap-1" aria-hidden="true">
              <span className="size-10 rounded-md bg-[#FF6B5B] shadow-[inset_-4px_-4px_0_#0002]" />
              <span className="size-10 rounded-md bg-[#58CC02] shadow-[inset_-4px_-4px_0_#0002]" />
            </span>
          </Polaroid>
          <div className="flex flex-col gap-3">
            <Title tone="solid" d={0.3} className="text-3xl sm:text-4xl">Visual from start to finish</Title>
            <p {...rv("up", 0.45)} className="font-semibold text-gray-600">
              No sound needed. Every lesson uses pictures, videos and signs, so Deaf and hard-of-hearing kids can learn on their own.
            </p>
          </div>
        </div>
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div className="flex flex-col gap-3 md:order-1 md:text-right">
            <Title tone="solid" className="text-3xl sm:text-4xl">Learn at your own pace</Title>
            <p {...rv("up", 0.15)} className="font-semibold text-gray-600">
              Stop anytime and pick up right where you left off. Each world you finish opens the next one.
            </p>
          </div>
          <div className="relative mx-auto flex items-end md:order-2">
            <span className="absolute bottom-2 left-1/2 h-6 w-64 -translate-x-1/2 rounded-[50%] bg-black/10" />
            <div {...rv("left", 0.3)} className="group size-40 sm:size-48"><LessonCharacter title="Word Concepts" color={color("Word Concepts")} className="size-full" /></div>
            <div {...rv("right", 0.5)} className="group -ml-6 size-40 sm:size-48"><LessonCharacter title="Calendar" color={color("Calendar")} className="size-full" /></div>
          </div>
        </div>
      </div>
    </section>
  );
}

// All the worlds scroll past.
function WorldsMarquee() {
  const row = [...CATEGORIES, ...CATEGORIES];
  return (
    <section id="worlds" className="overflow-hidden pb-16 text-center" style={{ background: PAPER }}>
      <Title tone="solid" className="mb-6 text-3xl">9 worlds to explore</Title>
      {/* Reveal on the wrapper: on the same element its animation would replace the marquee's. */}
      <div {...rv("up", 0.15)}>
        <div className="hp-marquee flex w-max gap-4">
          {row.map((c, i) => (
            <span key={i} className="group inline-flex items-center gap-2 rounded-full border-2 border-[#F3E2B8] bg-white py-1 pl-1 pr-5 font-body text-lg font-black text-gray-800">
              <LessonCharacter title={c.title} color={c.color} className="size-14" />
              {c.title}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

// What teachers get.
const TEACHER_CARDS = [
  { icon: ClipboardList, title: "Make your own quizzes", text: "Pick the signs from each lesson, choose picture or video questions, and set the passing score." },
  { icon: BarChart3, title: "See every learner's progress", text: "Check which worlds each student finished, their quiz scores and where they need help." },
];

function ForTeachers() {
  return (
    <section id="teachers" style={{ background: GOLD }}>
      <div className="mx-auto max-w-5xl px-4 py-16 text-center sm:px-6">
        <Title className="mb-8 text-3xl sm:text-4xl">Teachers lead the way</Title>
        <div className="grid gap-5 text-left md:grid-cols-2">
          {TEACHER_CARDS.map((c, i) => (
            <div key={c.title} {...rv("up", 0.15 + i * 0.15)} className="flex gap-4 rounded-3xl bg-white p-5 shadow-[0_6px_0_#C98A00]">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#E8F4FD] text-[#0077CE]">
                <c.icon aria-hidden="true" className="size-6" strokeWidth={2.5} />
              </span>
              <div>
                <h3 className="font-body text-lg font-black text-gray-900">{c.title}</h3>
                <p className="text-sm font-semibold text-gray-600">{c.text}</p>
              </div>
            </div>
          ))}
        </div>
        <Link to="/teacher/login" {...rv("up", 0.45)} className="mt-6 inline-block font-extrabold text-[#5B3A00] underline underline-offset-4">
          Teacher log in →
        </Link>
      </div>
    </section>
  );
}

function WhySign() {
  return (
    <section className="relative overflow-hidden" style={{ background: SKYLIGHT }}>
      <Cloud className="left-[8%] top-16" />
      <Cloud className="right-[10%] top-[70%] scale-75" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 sm:px-6 md:grid-cols-2">
        <div className="flex flex-col gap-3">
          <Title tone="gold" className="text-3xl sm:text-4xl">One sign at a time, closer to everyone</Title>
          <p {...rv("up", 0.15)} className="font-bold text-[#0B3B63]">
            Sign language helps Deaf kids talk with family, friends and teachers. Hudyat makes the first signs easy, and fun to keep practising.
          </p>
        </div>
        <div className="relative mx-auto w-full max-w-md">
          <div {...rv("pop", 0.1)} className="group rotate-[2deg] rounded-[28px] bg-white p-3 shadow-[0_10px_0_#9CC9EC]">
            <Stage title="Family" className="h-60 rounded-[20px]" />
          </div>
          <div {...rv("fly", 0.5)} className="group absolute -right-6 -top-16 size-32">
            <LessonCharacter title="Numbers" color={color("Numbers")} className="size-full" />
          </div>
          <span aria-hidden="true" className="lc-float absolute -bottom-6 -right-3 flex gap-1">
            <span {...rv("rise", 1.3)} className="h-10 w-8 rounded-[50%] bg-[#FF4B4B] shadow-[inset_-4px_-4px_0_#0002]" />
            <span {...rv("rise", 1.5)} className="mt-3 h-9 w-7 rounded-[50%] bg-[#FF6B5B] shadow-[inset_-4px_-4px_0_#0002]" />
          </span>
        </div>
      </div>
    </section>
  );
}

const WAYS = [
  { title: "Learn", world: "Greetings", text: "Meet each sign: what it means, when to use it and how to make it." },
  { title: "Practice", world: "Colors", text: "Sign in front of your camera and see if you got it right." },
  { title: "Quiz", world: "Shapes", text: "Pick the sign, name the sign, and earn your stars." },
];

function ThreeWays() {
  return (
    <section className="relative" style={{ background: `linear-gradient(${SKYLIGHT} 0 40%, ${SAND} 40%)` }}>
      <svg viewBox="0 0 1440 200" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-x-0 top-[22%] h-40 w-full">
        <path d="M0 120 Q300 30 640 100 T1440 80 V200 H0z" fill="#FFE7AE" />
        <path d="M0 160 Q420 90 900 150 T1440 140 V200 H0z" fill={SAND} />
      </svg>
      <div className="relative mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6">
        <Title tone="gold" className="mb-10 text-center text-3xl sm:text-4xl">Three ways to play</Title>
        <div className="grid gap-6 md:grid-cols-3">
          {WAYS.map((w, i) => (
            <div key={w.title} {...rv("pop", 0.15 + i * 0.15)} className="group flex flex-col overflow-hidden rounded-3xl border-4 border-white bg-white shadow-[0_8px_0_#C98A00]">
              <Stage title={w.world} className="h-44" />
              <div className="flex flex-1 flex-col gap-2 p-5">
                <h3 className="font-body text-2xl font-black text-[#0077CE]">{w.title}</h3>
                <p className="flex-1 text-sm font-semibold text-gray-600">{w.text}</p>
                <NavLink to="/login">
                  <ElevatedButton text="START" className="w-full" />
                </NavLink>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Accounts come from teachers, so this points to log in.
function GetStarted() {
  return (
    <section style={{ background: BLUE }}>
      <div className="mx-auto grid max-w-5xl items-center gap-8 px-4 py-16 sm:px-6 md:grid-cols-[1fr_1.1fr]">
        <div className="flex flex-col items-center gap-2 text-center md:items-start md:text-left">
          <Title className="text-3xl sm:text-4xl">Excited to start?</Title>
          <p {...rv("up", 0.15)} className="font-bold text-white">Your signing adventure begins here.</p>
          <div {...rv("left", 0.3)} className="group size-48 sm:size-56">
            <LessonCharacter title="Colors" color={color("Colors")} className="size-full" />
          </div>
        </div>
        <div {...rv("right", 0.2)} className="rounded-3xl bg-white p-6 shadow-[0_10px_0_#004F8A] sm:p-8">
          <h3 className="font-body text-2xl font-black text-[#0077CE]">Get your account</h3>
          <p className="mt-1 text-sm font-semibold text-gray-600">Your teacher gives you a username and password. Then you're ready to go!</p>
          <ol className="my-5 flex flex-col gap-3">
            {[
              [Hand, "Ask your teacher for your account"],
              [Eye, "Log in with your username"],
              [Star, "Pick a world and start signing"],
            ].map(([Icon, text], i) => {
              const I = Icon as typeof Hand;
              return (
                <li key={i} {...rv("up", 0.5 + i * 0.15)} className="flex items-center gap-3 rounded-2xl bg-[#FFF8E8] p-3 font-bold text-gray-800">
                  <span className="grid size-9 place-items-center rounded-full bg-[#0077CE] text-white">
                    <I aria-hidden="true" className="size-5" strokeWidth={2.6} />
                  </span>
                  {String(text)}
                </li>
              );
            })}
          </ol>
          <NavLink to="/login">
            <ElevatedButton text="LOG IN" size="lg" className="w-full" />
          </NavLink>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  const { ref, zoom } = useFit(1200, 0.55);
  return (
    <footer className="relative overflow-hidden" style={{ background: `linear-gradient(${CREAM}, #FFEFC7)` }}>
      <Sparkle className="left-[44%] top-10 hidden md:block" />
      <Sparkle className="right-[5%] top-8 hidden w-7 lg:block" />
      <div className="relative mx-auto flex max-w-6xl flex-col gap-6 px-4 pt-12 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col gap-4">
          <Brand />
          <nav className="flex flex-wrap gap-5 text-sm font-extrabold text-gray-800">
            {NAV.map(([label, href]) => <a key={href} href={href} className="hover:underline">{label}</a>)}
            <Link to="/teacher/login" className="hover:underline">Teacher log in</Link>
          </nav>
          <Title tone="gold" className="text-3xl sm:text-4xl">Ready for a signing adventure?</Title>
        </div>
        <div className="flex max-w-sm flex-col items-start gap-4 md:pt-14">
          <p {...rv("up", 0.15)} className="font-bold text-gray-700">Grab your account from your teacher, log in, and meet your first signing buddy today!</p>
          <Start />
        </div>
      </div>
      <div ref={ref} className="relative mt-6 flex justify-center overflow-hidden" style={{ height: 300 * zoom }}>
        <div className="relative shrink-0" style={{ width: 1200, height: 300, zoom }} aria-hidden="true">
          <svg viewBox="0 0 1200 300" className="absolute inset-0">
            <path d="M0 150 Q200 60 420 130 T860 110 T1200 120 V300 H0z" fill="#FFE7AE" />
            <path d="M0 210 Q300 140 640 200 T1200 190 V300 H0z" fill={SAND} />
            {[60, 110, 1080, 1130].map((x, i) => (
              <g key={x}>
                <rect x={x - 3} y={110 - (i % 2) * 20} width={6} height={50} fill="#8B5E34" />
                <ellipse cx={x} cy={100 - (i % 2) * 20} rx={22} ry={40} fill={i % 2 ? "#4CAF50" : "#2F8F3A"} />
              </g>
            ))}
          </svg>
          {/* little school house */}
          <At x={150} y={96} w={150} h={90}>
            <span className="absolute inset-x-0 top-0 h-10 bg-[#B42318]" style={{ clipPath: "polygon(50% 0, 100% 100%, 0 100%)" }} />
            <span className="absolute inset-x-3 bottom-0 top-10 bg-[#FF6B5B]">
              <span className="absolute bottom-0 left-1/2 h-8 w-7 -translate-x-1/2 rounded-t-md bg-[#7C2D12]" />
              <span className="absolute left-3 top-3 size-6 border-2 border-white bg-[#8ED8FF]" />
              <span className="absolute right-3 top-3 size-6 border-2 border-white bg-[#8ED8FF]" />
            </span>
          </At>
          <B title="Family" x={320} y={110} size={150} reveal="ride" d={0.20} />
          <B title="Greetings" x={500} y={130} size={120} reveal="ride" d={0.45} />
          <B title="Alphabet" x={644} y={140} size={110} reveal="ride" d={0.70} />
          <B title="Shapes" x={780} y={146} size={104} reveal="ride" d={0.95} />
          <B title="Colors" x={904} y={130} size={120} reveal="ride" d={1.20} />
          <B title="Numbers" x={950} y={10} size={96} reveal="fly" d={1.5} />
        </div>
      </div>
      <div className="relative flex flex-wrap items-center justify-center gap-4 bg-[#FFD98A] px-4 pb-6 text-xs font-bold text-[#5B3A00]">
        <span>© 2026 Hudyat</span>
        <span>Filipino Sign Language for kids</span>
      </div>
    </footer>
  );
}

export default function HomePage() {
  const root = useReveal();
  return (
    <div ref={root} className="hp-page min-h-screen overflow-x-hidden" style={{ background: CREAM }}>
      <Hero />
      <div style={{ background: "#FFEFC7" }}><Wave fill={BLUE} className="-mt-px" /></div>
      <MadeForHands />
      <div style={{ background: BLUE }}><Wave fill={PAPER} /></div>
      <Features />
      <WorldsMarquee />
      <div style={{ background: PAPER }}><Wave fill={GOLD} /></div>
      <ForTeachers />
      <div style={{ background: GOLD }}><Wave fill={SKYLIGHT} /></div>
      <WhySign />
      <ThreeWays />
      <div style={{ background: SAND }}><Wave fill={BLUE} /></div>
      <GetStarted />
      <div style={{ background: BLUE }}><Wave fill={CREAM} /></div>
      <Footer />
      <div className="h-16 bg-[#FFD98A]" />
    </div>
  );
}
