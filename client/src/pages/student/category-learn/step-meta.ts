import { Camera, Hand, Lightbulb, MessageCircle } from "lucide-react";

import type { LessonStep } from "@/api/learning-api";

export const STEPS: LessonStep[] = ["meaning", "context", "how", "try"];

// Each step keeps one colour and icon everywhere, so children recognise it without reading.
export const STEP_META = {
  meaning: { label: "Meaning", icon: Lightbulb, solid: "bg-amber-400 text-gray-900", ring: "#FBBF24", question: ["What is the meaning of", "?"] },
  context: { label: "When to Use", icon: MessageCircle, solid: "bg-sky-600 text-white", ring: "#0284C7", question: ["When do we use", "?"] },
  how: { label: "How to Sign", icon: Hand, solid: "bg-emerald-600 text-white", ring: "#059669", question: ["How do we sign", "?"] },
  try: { label: "Try", icon: Camera, solid: "bg-violet-600 text-white", ring: "#7C3AED", question: ["Now you try", "!"] },
} satisfies Record<LessonStep, { label: string; icon: typeof Hand; solid: string; ring: string; question: [string, string] }>;

