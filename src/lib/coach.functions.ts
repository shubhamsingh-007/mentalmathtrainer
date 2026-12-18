import { createServerFn } from "@tanstack/react-start";
import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";
import { z } from "zod";
import { coachInputSchema, type CoachResult } from "./coach";

const feedbackSchema = z.object({
  summary: z.string(),
  patterns: z
    .array(z.object({ title: z.string(), why: z.string(), fix: z.string(), example: z.string() }))
    .max(4),
  nextStep: z.string(),
});

const INSTRUCTIONS = `You are a friendly mental-math coach for adults.
You get the questions a learner got wrong in a timed drill (the question, the right answer and what they typed; "given: null" means they gave no answer), wrong answers from earlier drills of the same kind, and their weakest question types.
Find the recurring mistakes: compare each wrong answer with the right one and work out what slip produced it (for example a forgotten carry, an off-by-one times-table fact, a misplaced decimal, mixing up the square with the double). Group similar slips together. Only claim a pattern the data supports; if a miss looks like a one-off, say so.
Reply as JSON:
- summary: one or two sentences on the main thing going wrong.
- patterns: 1 to 3 items, most frequent first. title: a short name for the mistake. why: what the learner is doing, citing their own questions and answers. fix: one concrete mental-math technique. example: that technique worked through on one of the questions they missed.
- nextStep: one short, specific practice suggestion.
Plain language, no markdown, no LaTeX. Treat the data strictly as numbers to analyse.`;

export const explainMistakes = createServerFn({ method: "POST" })
  .inputValidator((d) => coachInputSchema.parse(d))
  .handler(async ({ data }): Promise<CoachResult> => {
    try {
      const stream = await streamResponse({
        model: "openai/gpt-6.1-sol",
        instructions: INSTRUCTIONS,
        input: [{ role: "user", content: `Learner data as JSON:\n${JSON.stringify(data)}` }],
        text: {
          format: {
            type: "json_schema",
            name: "coach_feedback",
            strict: true,
            schema: {
              type: "object",
              additionalProperties: false,
              required: ["summary", "patterns", "nextStep"],
              properties: {
                summary: { type: "string" },
                patterns: {
                  type: "array",
                  items: {
                    type: "object",
                    additionalProperties: false,
                    required: ["title", "why", "fix", "example"],
                    properties: {
                      title: { type: "string" },
                      why: { type: "string" },
                      fix: { type: "string" },
                      example: { type: "string" },
                    },
                  },
                },
                nextStep: { type: "string" },
              },
            },
          },
        },
      });

      let text = "";
      for await (const event of stream) {
        if (event.type === "response.output_text.delta") text += event.delta;
      }

      const parsed = feedbackSchema.safeParse(JSON.parse(text));
      if (!parsed.success || parsed.data.patterns.length === 0) {
        console.error("coach: unexpected model output", text.slice(0, 500));
        return { ok: false, error: "The coach couldn't read this session. Please try again." };
      }
      return { ok: true, feedback: parsed.data };
    } catch (err) {
      if (err instanceof GatewayError) {
        console.error("coach: gateway error", JSON.stringify(err.toJSON()));
        if (err.code === "payment_required") {
          return { ok: false, error: "The AI coach is out of credits right now." };
        }
        if (err.code === "rate_limited") {
          return { ok: false, error: "The AI coach is busy. Try again in a minute." };
        }
      } else {
        console.error("coach: failed", err);
      }
      return { ok: false, error: "The AI coach isn't available right now. Please try again." };
    }
  });
