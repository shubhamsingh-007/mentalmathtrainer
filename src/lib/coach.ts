import { z } from "zod";
import type { Pattern } from "./math";
import type { SessionResult } from "./progress";

/** A question prompt as the drill engine writes it, e.g. "18% tip on $72" or "30 is 25% of?". */
const PROMPT_TOKEN = /^(of\??|is|tip|on|[0-9$%+\-−×÷²³√^/.?]+)$/;
const promptSchema = z
  .string()
  .min(1)
  .max(40)
  .refine((s) => s.split(" ").every((t) => PROMPT_TOKEN.test(t)), "Not a drill question");

const mistakeSchema = z.object({
  prompt: promptSchema,
  answer: z.number().finite(),
  given: z.number().finite().nullable(),
  pattern: z
    .string()
    .regex(/^[a-z0-9.]{1,20}$/)
    .optional(),
});

export const coachInputSchema = z.object({
  op: z.enum(["add-sub", "mul-div", "powers", "percent"]),
  difficulty: z.enum(["easy", "medium", "hard"]),
  total: z.number().int().min(1).max(200),
  correct: z.number().int().min(0).max(200),
  missed: z.array(mistakeSchema).min(1).max(30),
  earlierMissed: z.array(mistakeSchema).max(20),
  weakPatterns: z
    .array(
      z.object({
        pattern: z.string().regex(/^[a-z0-9.]{1,20}$/),
        seen: z.number().int().min(0).max(100000),
        correct: z.number().int().min(0).max(100000),
      }),
    )
    .max(10),
});
export type CoachInput = z.infer<typeof coachInputSchema>;

export interface CoachFeedback {
  summary: string;
  patterns: { title: string; why: string; fix: string; example: string }[];
  nextStep: string;
}

export type CoachResult = { ok: true; feedback: CoachFeedback } | { ok: false; error: string };

type Missed = SessionResult["missed"][number];

function toMistake(m: Missed): CoachInput["missed"][number] {
  return {
    prompt: m.prompt,
    answer: m.answer,
    given: m.given,
    ...(m.pattern ? { pattern: m.pattern } : {}),
  };
}

/** Builds what the coach sees: this session's misses plus earlier misses of the same kind. */
export function buildCoachInput(
  result: SessionResult,
  history: SessionResult[],
  stats: { pattern: Pattern; seen: number; correct: number }[],
): CoachInput {
  const earlier = history
    .filter((h) => h.finishedAt !== result.finishedAt && h.op === result.op)
    .flatMap((h) => h.missed)
    .slice(0, 20);
  const weak = stats
    .filter((s) => s.seen >= 3 && s.correct < s.seen)
    .sort((a, b) => a.correct / a.seen - b.correct / b.seen)
    .slice(0, 10);
  return {
    op: result.op,
    difficulty: result.difficulty,
    total: result.total,
    correct: result.correct,
    missed: result.missed.slice(0, 30).map(toMistake),
    earlierMissed: earlier.map(toMistake),
    weakPatterns: weak,
  };
}
