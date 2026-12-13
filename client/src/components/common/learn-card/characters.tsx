/* eslint-disable react-refresh/only-export-components -- PALETTE is shared with the cards and worlds */
/*
 * Lesson characters ("buddies"): outlined flat bodies with a shade rim, big
 * googly eyes that blink and glance around, blush, an open smile, arms (raised
 * ones wave), feet, and a prop per lesson. Hover (on a `.group` ancestor) → hop
 * + happy ^^ eyes. `asleep` → closed eyes, floating Zs, greyed out (locked
 * lessons). Motion lives in learn-card.css. The previous characters are kept
 * in ./characters-classic.tsx.
 */
import { useId } from "react";

import type { CategoryColor } from "@/components/common/categories.constants";

export const PALETTE: Record<CategoryColor, { main: string; light: string; dark: string }> = {
  green: { main: "#84CC16", light: "#ECFCCB", dark: "#4D7C0F" },
  yellow: { main: "#FACC15", light: "#FEF9C3", dark: "#A16207" },
  blue: { main: "#38BDF8", light: "#E0F2FE", dark: "#0369A1" },
  purple: { main: "#C084FC", light: "#F3E8FF", dark: "#7E22CE" },
  orange: { main: "#FB923C", light: "#FFEDD5", dark: "#C2410C" },
  red: { main: "#F87171", light: "#FEE2E2", dark: "#B91C1C" },
};

// Drawn around (0,0). Shared with the Family world.
export const HEART_D = "M0 -3 c-3 -4.5 -10 -1.5 -6.5 4 L0 7 l6.5 -6 c3.5 -5.5 -3.5 -8.5 -6.5 -4z";

type Tone = { main: string; light: string; dark: string };
const INK = "#2B2B2B";
const GOLD: Tone = { main: "#FFC145", light: "#FFF1CC", dark: "#B7791F" };
const PINK: Tone = { main: "#FF86D0", light: "#FFE0F3", dark: "#B83E8A" };
const SKY: Tone = { main: "#38BDF8", light: "#E0F2FE", dark: "#0369A1" };
const RED: Tone = { main: "#FF6B5B", light: "#FFE1DC", dark: "#B42318" };
const PAPER: Tone = { main: "#FFFFFF", light: "#F4F4F5", dark: "#9CA3AF" };

const rr = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 -${r} ${r}h-${w - 2 * r}a${r} ${r} 0 0 1 -${r} -${r}v-${h - 2 * r}a${r} ${r} 0 0 1 ${r} -${r}z`;

const BLOB = "M60 26 C84 26 94 46 94 66 C94 88 80 98 60 98 C40 98 26 88 26 66 C26 46 36 26 60 26z";

// Outlined, shaded body: fill, bottom-right shade, top-left shine, then the outline on top.
function Body({ d, tone, children }: { d: string; tone: Tone; children?: React.ReactNode }) {
  const id = `bd${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <g>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <path d={d} fill={tone.dark} opacity={0.45} />
        <path d={d} fill={tone.main} transform="translate(-4 -5)" />
        {children}
      </g>
      <path d={d} fill="none" stroke={tone.dark} strokeWidth={3.2} strokeLinejoin="round" />
    </g>
  );
}

function Face({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="lc-eyes">
        <g className="lc-blink">
          <ellipse cx={-9.5} cy={0} rx={8.5} ry={9.5} fill="#fff" stroke={INK} strokeWidth={2} />
          <ellipse cx={9.5} cy={0} rx={8.5} ry={9.5} fill="#fff" stroke={INK} strokeWidth={2} />
          <g className="lc-look">
            <circle cx={-8} cy={1.5} r={4.6} fill={INK} />
            <circle cx={11} cy={1.5} r={4.6} fill={INK} />
            <circle cx={-6.5} cy={-0.5} r={1.7} fill="#fff" />
            <circle cx={12.5} cy={-0.5} r={1.7} fill="#fff" />
          </g>
        </g>
      </g>
      <path className="lc-shut" d="M-16 0 q6.5 7 13 0 M3 0 q6.5 7 13 0" fill="none" stroke={INK} strokeWidth={3.2} strokeLinecap="round" />
      <path className="lc-happy" d="M-16 3 q6.5 -10 13 0 M3 3 q6.5 -10 13 0" fill="none" stroke={INK} strokeWidth={3.2} strokeLinecap="round" />
      <ellipse cx={-17} cy={11} rx={4.5} ry={2.8} fill="#FF7A93" opacity={0.6} />
      <ellipse cx={17} cy={11} rx={4.5} ry={2.8} fill="#FF7A93" opacity={0.6} />
      <path d="M-7.5 10 h15 a7.5 8 0 0 1 -15 0z" fill="#7A1F2B" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
      <ellipse cx={0} cy={15.2} rx={4} ry={2.3} fill="#FF7A93" />
    </g>
  );
}

// An arm from the shoulder; raised arms wave from the shoulder (bv-wave-l/-r set the pivot corner).
function Arm({ x, y, side, up, still, tone }: { x: number; y: number; side: -1 | 1; up?: boolean; still?: boolean; tone: Tone }) {
  const hx = x + side * (up ? 15 : 12);
  const hy = y + (up ? -19 : 15);
  const d = up ? `M${x} ${y} Q${x + side * 15} ${y} ${hx} ${hy}` : `M${x} ${y} Q${x + side * 10} ${y + 4} ${hx} ${hy}`;
  return (
    <g className={up && !still ? (side === 1 ? "bv-wave-r" : "bv-wave-l") : undefined}>
      <path d={d} fill="none" stroke={tone.dark} strokeWidth={9.5} strokeLinecap="round" />
      <path d={d} fill="none" stroke={tone.main} strokeWidth={5.5} strokeLinecap="round" />
      <circle cx={hx} cy={hy} r={6} fill={tone.main} stroke={tone.dark} strokeWidth={2.6} />
      <circle cx={hx - side * 4.5} cy={hy - (up ? 1 : 3)} r={2.6} fill={tone.main} stroke={tone.dark} strokeWidth={2} />
    </g>
  );
}

const Feet = ({ y, x = 60, gap = 12, tone }: { y: number; x?: number; gap?: number; tone: Tone }) => (
  <g fill={tone.main} stroke={tone.dark} strokeWidth={2.8}>
    <ellipse cx={x - gap} cy={y} rx={9} ry={5.5} />
    <ellipse cx={x + gap} cy={y} rx={9} ry={5.5} />
  </g>
);

const Belly = ({ cx, cy, rx, ry, tone }: { cx: number; cy: number; rx: number; ry: number; tone: Tone }) => (
  <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={tone.light} opacity={0.85} />
);

// A round blob buddy, reused by Greetings and the Family trio.
function Blob({ tone, wave = "r", hat }: { tone: Tone; wave?: "l" | "r" | "both" | "none"; hat?: React.ReactNode }) {
  return (
    <>
      <Feet y={100} tone={tone} />
      <Body d={BLOB} tone={tone}>
        <Belly cx={60} cy={88} rx={20} ry={11} tone={tone} />
      </Body>
      <Face x={60} y={60} />
      <Arm x={29} y={70} side={-1} up={wave === "l" || wave === "both"} tone={tone} />
      <Arm x={91} y={70} side={1} up={wave === "r" || wave === "both"} tone={tone} />
      {hat}
    </>
  );
}

const Heart = ({ x, y, s, delay }: { x: number; y: number; s: number; delay: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path className="lc-float" d={HEART_D} fill="#FF4B4B" stroke="#B42318" strokeWidth={1.2} style={{ animationDelay: delay }} />
  </g>
);

type Draw = (c: Tone) => React.ReactNode;

const BUDDIES: Record<string, Draw> = {
  // Letter block in a backwards cap, "A" on the belly.
  Alphabet: (c) => (
    <>
      <g className="lc-float" style={{ animationDelay: "-1s" }}>
        <Body d={rr(0, 50, 20, 20, 5)} tone={GOLD} />
        <text x={10} y={64.5} textAnchor="middle" fontSize={13} fontWeight={900} fill="#fff" stroke={GOLD.dark} strokeWidth={0.8}>B</text>
      </g>
      <Feet y={98} tone={c} />
      <Body d={rr(28, 32, 64, 62, 18)} tone={c}>
        <rect x={44} y={72} width={32} height={18} rx={8} fill={c.light} opacity={0.9} />
      </Body>
      <text x={60} y={87.5} textAnchor="middle" fontSize={14} fontWeight={900} fill={c.dark}>A</text>
      <Face x={60} y={54} s={0.9} />
      <Arm x={30} y={70} side={-1} tone={c} />
      <Arm x={90} y={68} side={1} up tone={c} />
      <path d="M38 38 q22 -26 46 -2z" fill={RED.main} stroke={RED.dark} strokeWidth={3} strokeLinejoin="round" />
      <path d="M38 37 q-12 -2 -16 5 q10 3 18 -1z" fill={RED.main} stroke={RED.dark} strokeWidth={2.6} strokeLinejoin="round" />
      <circle cx={61} cy={23} r={3} fill={RED.dark} />
    </>
  ),
  // Balloon in a party hat, holding a "1" badge; floats instead of standing.
  Numbers: (c) => (
    <>
      <path d="M60 92 q-7 7 0 13 q6 5 0 11" fill="none" stroke="#9CA3AF" strokeWidth={2.2} strokeLinecap="round" />
      <g className="lc-float">
        <Body d="M60 22 C84 22 94 42 92 58 C90 76 76 88 60 88 C44 88 30 76 28 58 C26 42 36 22 60 22z M55 88 h10 l-5 6z" tone={c}>
          <circle cx={60} cy={76} r={9} fill={c.light} opacity={0.9} />
        </Body>
        <text x={60} y={81} textAnchor="middle" fontSize={13} fontWeight={900} fill={c.dark}>1</text>
        <Face x={60} y={48} s={0.9} />
        <Arm x={31} y={60} side={-1} up tone={c} />
        <Arm x={89} y={60} side={1} tone={c} />
        <path d="M49 27 L60 3 L71 27z" fill={PINK.main} stroke={PINK.dark} strokeWidth={2.8} strokeLinejoin="round" />
        <path d="M53 18 l10 4 M56 11 l7 3" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" />
        <circle cx={60} cy={3} r={4} fill={GOLD.main} stroke={GOLD.dark} strokeWidth={2} />
      </g>
      <g className="lc-glyph" fontWeight={900} fontSize={16}>
        <text x={104} y={30} fill={SKY.main} stroke={SKY.dark} strokeWidth={0.8}>2</text>
        <text x={2} y={84} fill={PINK.main} stroke={PINK.dark} strokeWidth={0.8}>3</text>
      </g>
    </>
  ),
  // Round kid buddy waving hello, with a "Hi!" speech bubble and a hair curl.
  Greetings: (c) => (
    <>
      <Blob tone={c} hat={<path d="M56 28 q-4 -12 9 -14 q-6 7 -1 14z" fill="#5B3A29" stroke="#3E2619" strokeWidth={2} strokeLinejoin="round" />} />
      <g className="lc-float" style={{ animationDelay: "-.5s" }}>
        {/* one outline for pill + tail, with the tail pointing at the speaker's head */}
        <path d="M13 2 h12 a11 11 0 0 1 0 22 h-1 l8 8 l-14 -8 h-5 a11 11 0 0 1 0 -22z" fill="#fff" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
        <text x={19} y={17.5} textAnchor="middle" fontSize={12} fontWeight={900} fill={c.dark}>Hi!</text>
      </g>
    </>
  ),
  // Paint droplet wearing a beret, brush in hand.
  Colors: (c) => (
    <>
      <Feet y={102} tone={c} />
      <Body d="M60 18 C60 18 30 54 30 72 a30 30 0 0 0 60 0 C90 54 60 18 60 18z" tone={c}>
        <Belly cx={60} cy={92} rx={18} ry={10} tone={c} />
      </Body>
      <Face x={60} y={70} s={0.9} />
      <Arm x={33} y={80} side={-1} tone={c} />
      <g className="bv-wave-r">
        <Arm x={87} y={78} side={1} up still tone={c} />
        <path d="M102 59 L112 36" stroke="#C98A4B" strokeWidth={4} strokeLinecap="round" />
        <path d="M110 40 q4 -10 6 -12 q2 6 -2 13z" fill={SKY.main} stroke={SKY.dark} strokeWidth={1.8} />
      </g>
      <ellipse cx={56} cy={25} rx={19} ry={7} fill={RED.main} stroke={RED.dark} strokeWidth={2.8} transform="rotate(-14 56 25)" />
      <path d="M54 17 l2 -6" stroke={RED.dark} strokeWidth={3} strokeLinecap="round" />
      <g className="lc-float" style={{ animationDelay: "-1.2s" }}>
        <path d="M12 30 c0 0 -7 9 -7 13 a7 7 0 0 0 14 0 c0 -4 -7 -13 -7 -13z" fill={PINK.main} stroke={PINK.dark} strokeWidth={2} />
        <path d="M18 64 c0 0 -5 7 -5 10 a5 5 0 0 0 10 0 c0 -3 -5 -10 -5 -10z" fill={GOLD.main} stroke={GOLD.dark} strokeWidth={2} />
      </g>
    </>
  ),
  // Circle buddy in a triangle party hat, holding a square block.
  Shapes: (c) => (
    <>
      <Feet y={100} tone={c} />
      <Body d="M28 64 a32 32 0 1 0 64 0 a32 32 0 1 0 -64 0z" tone={c}>
        <Belly cx={60} cy={86} rx={18} ry={9} tone={c} />
      </Body>
      <Face x={60} y={62} s={0.9} />
      <path d="M45 38 L60 8 L75 38z" fill={GOLD.main} stroke={GOLD.dark} strokeWidth={3} strokeLinejoin="round" />
      <Arm x={30} y={72} side={-1} tone={c} />
      <g transform="rotate(-10 18 88)">
        <rect x={6} y={78} width={20} height={20} rx={4} fill={PINK.main} stroke={PINK.dark} strokeWidth={2.6} />
      </g>
      <Arm x={90} y={70} side={1} up tone={c} />
    </>
  ),
  // Calendar page with a red header and binder rings.
  Calendar: (c) => (
    <>
      <Feet y={100} tone={PAPER} />
      <Body d={rr(26, 32, 68, 64, 14)} tone={PAPER}>
        <rect x={0} y={0} width={120} height={50} fill={c.main} />
        <rect x={0} y={46} width={120} height={4} fill={c.dark} opacity={0.4} />
      </Body>
      <rect x={40} y={22} width={8} height={18} rx={4} fill="#9CA3AF" stroke="#6B7280" strokeWidth={2} />
      <rect x={72} y={22} width={8} height={18} rx={4} fill="#9CA3AF" stroke="#6B7280" strokeWidth={2} />
      <Face x={60} y={70} s={0.85} />
      <Arm x={28} y={74} side={-1} up tone={PAPER} />
      <Arm x={92} y={74} side={1} tone={PAPER} />
    </>
  ),
  // Rounded explorer (speech bubble without its tail): bucket hat and a magnifying glass.
  "WH Questions": (c) => (
    <>
      <Feet y={92} x={60} tone={c} />
      <Body d={rr(22, 30, 76, 58, 22)} tone={c}>
        <Belly cx={58} cy={80} rx={20} ry={7} tone={c} />
      </Body>
      <Face x={60} y={58} s={0.9} />
      <path d="M42 27 q18 -24 38 0z" fill="#F2C57C" stroke="#B7791F" strokeWidth={2.8} strokeLinejoin="round" />
      <ellipse cx={61} cy={27} rx={27} ry={5} fill="#F2C57C" stroke="#B7791F" strokeWidth={2.8} />
      <path d="M44 22 q17 -5 34 0" stroke={RED.main} strokeWidth={3} fill="none" />
      <Arm x={24} y={66} side={-1} tone={c} />
      <g className="bv-wave-r">
        <Arm x={96} y={64} side={1} up still tone={c} />
        <path d="M112 44 l8 -9" stroke="#8B5E34" strokeWidth={4} strokeLinecap="round" />
        <circle cx={121} cy={30} r={8} fill="#E0F7FF" fillOpacity={0.7} stroke={INK} strokeWidth={2.6} />
      </g>
      <text className="lc-glyph" x={8} y={24} fontSize={22} fontWeight={900} fill={GOLD.main} stroke={GOLD.dark} strokeWidth={1}>?</text>
    </>
  ),
  // Storybook with round glasses and an "abc" tag.
  "Word Concepts": (c) => (
    <>
      <Feet y={100} x={62} tone={c} />
      <rect x={36} y={30} width={56} height={64} rx={8} fill="#fff" stroke="#D4D4D8" strokeWidth={2.4} />
      <Body d={rr(28, 26, 58, 70, 10)} tone={c}>
        <rect x={28} y={26} width={9} height={70} fill={c.dark} opacity={0.35} />
        <rect x={46} y={74} width={30} height={12} rx={6} fill={c.light} opacity={0.9} />
      </Body>
      <text x={61} y={83.5} textAnchor="middle" fontSize={9} fontWeight={900} fill={c.dark}>abc</text>
      <Face x={60} y={52} s={0.85} />
      <g fill="none" stroke={INK} strokeWidth={2.4}>
        <circle cx={51.5} cy={52} r={9.5} />
        <circle cx={68.5} cy={52} r={9.5} />
        <path d="M59 50 q1.5 -2 3 0" />
      </g>
      <Arm x={30} y={70} side={-1} tone={c} />
      <Arm x={88} y={68} side={1} up tone={c} />
    </>
  ),
  // Dad, mom and kid standing on one ground line, holding hands (hands meet, bodies don't); hearts above.
  Family: (c) => (
    <>
      <Heart x={60} y={50} s={1.1} delay="0s" />
      <Heart x={47} y={40} s={0.7} delay="-.7s" />
      <Heart x={73} y={38} s={0.85} delay="-1.3s" />
      <g transform="translate(-8 50) scale(0.52)">
        <Blob tone={c} wave="none" />
      </g>
      <g transform="translate(66 50) scale(0.52)">
        <Blob
          tone={PINK}
          wave="none"
          hat={<path d="M74 28 l14 -8 l0 16z M74 28 l-14 -8 l0 16z" fill={RED.main} stroke={RED.dark} strokeWidth={2.4} strokeLinejoin="round" />}
        />
      </g>
      <g transform="translate(40 69) scale(0.34)">
        <Blob tone={GOLD} wave="none" />
      </g>
    </>
  ),
};

const FALLBACK: Draw = (c) => (
  <>
    <Feet y={100} tone={c} />
    <Body d="M60 14 l12 24 26 4 -19 18 4.5 26 -23.5 -12.5 -23.5 12.5 4.5 -26 -19 -18 26 -4z" tone={c} />
    <Face x={60} y={58} s={0.8} />
  </>
);

export function LessonCharacter({
  title,
  color,
  asleep = false,
  className,
}: {
  title: string;
  color: CategoryColor;
  asleep?: boolean;
  className?: string;
}) {
  const draw = BUDDIES[title] ?? FALLBACK;
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true" overflow="visible" fontFamily="Nunito, sans-serif">
      <g className={asleep ? "lc-asleep" : "lc-char"}>
        <g className="lc-idle">{draw(PALETTE[color])}</g>
      </g>
      {asleep && (
        <g fill="#AFAFAF" fontWeight={900}>
          <text className="lc-z" x={98} y={26} fontSize={18}>z</text>
          <text className="lc-z" x={108} y={12} fontSize={13} style={{ animationDelay: "-1s" }}>z</text>
        </g>
      )}
    </svg>
  );
}
