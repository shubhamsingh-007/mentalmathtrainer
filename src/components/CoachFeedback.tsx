import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getPatternStats } from "@/lib/adaptive";
import { buildCoachInput, type CoachFeedback as Feedback } from "@/lib/coach";
import { explainMistakes } from "@/lib/coach.functions";
import { loadProgress, type SessionResult } from "@/lib/progress";

const cacheKey = (r: SessionResult) => `mm.coach.${r.finishedAt}`;

export function CoachFeedback({ result }: { result: SessionResult }) {
  const explain = useServerFn(explainMistakes);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Reuse the explanation already made for this session instead of asking again.
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(cacheKey(result));
      if (raw) setFeedback(JSON.parse(raw) as Feedback);
    } catch {
      /* ignore */
    }
  }, [result]);

  async function run() {
    setLoading(true);
    setError(null);
    try {
      const res = await explain({
        data: buildCoachInput(result, loadProgress().history, getPatternStats()),
      });
      if (res.ok) {
        setFeedback(res.feedback);
        sessionStorage.setItem(cacheKey(result), JSON.stringify(res.feedback));
      } else {
        setError(res.error);
      }
    } catch {
      setError("The AI coach isn't available right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      aria-labelledby="coach-heading"
      className="mt-8 rounded-xl border border-primary/25 bg-primary/5 p-5"
    >
      <h2
        id="coach-heading"
        className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-primary"
      >
        ✦ AI coach
      </h2>

      {feedback ? (
        <div className="mt-3 space-y-4">
          <p className="text-sm leading-relaxed text-foreground">{feedback.summary}</p>
          <ul className="space-y-3">
            {feedback.patterns.map((p, i) => (
              <li key={i} className="rounded-lg border border-border bg-card p-4 text-sm">
                <h3 className="font-display font-semibold">{p.title}</h3>
                <p className="mt-1 leading-relaxed text-muted-foreground">{p.why}</p>
                <p className="mt-2 leading-relaxed">
                  <span className="font-semibold">Fix: </span>
                  {p.fix}
                </p>
                <p className="numeric mt-2 rounded-md bg-muted px-3 py-2 leading-relaxed">
                  {p.example}
                </p>
              </li>
            ))}
          </ul>
          <p className="text-sm leading-relaxed">
            <span className="font-semibold">Next: </span>
            {feedback.nextStep}
          </p>
        </div>
      ) : (
        <>
          <p className="mt-2 text-sm text-muted-foreground">
            Get a short explanation of the mistakes you keep making and how to fix them.
          </p>
          <button
            type="button"
            onClick={run}
            disabled={loading}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-70"
          >
            {loading ? (
              <>
                <span
                  aria-hidden
                  className="size-4 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground"
                />
                Looking at your answers…
              </>
            ) : error ? (
              "Try again"
            ) : (
              "Explain my mistakes"
            )}
          </button>
          {error ? (
            <p role="alert" className="mt-3 text-sm text-destructive">
              {error}
            </p>
          ) : null}
          <p className="mt-3 text-xs text-muted-foreground">
            Tapping this sends your missed questions and answers to an AI model. Nothing else
            leaves your device.
          </p>
        </>
      )}
    </section>
  );
}
