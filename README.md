<div align="center">

# Mind Math

### A quiet gym for your mind.

Build confidence with numbers through focused drills, adaptive practice, and feedback that helps you understand your mistakes.

**4 practice modes · 3 difficulty levels · No account required**

[**Try Mind Math →**](https://mentalmathtrainer.lovable.app) · [Practice](https://mentalmathtrainer.lovable.app/practice) · [Techniques](https://mentalmathtrainer.lovable.app/how-it-works)

</div>

---

## The pitch

Mental math is useful far beyond the classroom: splitting a bill, checking a discount, estimating a total, or making a quick decision without reaching for a calculator. But for adults who feel out of practice, getting started can be harder than the arithmetic itself.

**Mind Math makes that first step simple.** Choose a skill, set your difficulty, and work through a short drill. Learn a shortcut when you get stuck, race a virtual pacer when you want a challenge, and review your mistakes before the next session.

The product turns a practice session into a repeatable loop:

**Practice → Get feedback → Understand the mistake → Try again**

### Who it's for

- **Adults rebuilding number confidence** who want a low-friction place to practice.
- **Busy learners** who prefer a focused drill over a long lesson.
- **People motivated by a challenge** who enjoy tracking accuracy, speed, and personal bests.

Mind Math is an arithmetic practice tool—not a clinical cognitive-training product. It does not promise medical benefits or a measured improvement in general intelligence.

## What makes it different

| Product choice                         | Why it matters                                                                                                                |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| **Start without an account**           | No registration step between deciding to practice and answering the first question.                                           |
| **Practice that responds to mistakes** | Weaker question patterns receive more weight, so drills can revisit the skills that need attention.                           |
| **Learn while you practice**           | Contextual hints offer a mental shortcut rather than just marking an answer wrong.                                            |
| **Compete against a pacer**            | A virtual bot gives speed a visible reference without requiring another player.                                               |
| **Review with an optional AI coach**   | On request, the coach explains possible recurring slips, works through a missed question, and suggests what to practice next. |
| **Keep progress on your device**       | Session history and practice statistics stay in browser storage; no user account or cloud progress sync is required.          |

## The experience

### 1. Pick your workout

Choose an operation, **Easy / Medium / Hard**, and **10, 25, or 50 questions**. Enable optional pressure mode for a **10-second limit per question**; a timeout counts as a miss.

| Mode                         | Skills covered                                                                           |
| ---------------------------- | ---------------------------------------------------------------------------------------- |
| **Add & Subtract**           | Place-value arithmetic, carrying, and borrowing                                          |
| **Multiply & Divide**        | Times tables, clean division, and multiplication shortcuts                               |
| **Squares / Roots / Powers** | Squares, perfect-square roots, cubes, and powers of two                                  |
| **Percentages & Fractions**  | Percentages, fraction-of-a-number questions, tips, and finding a whole from a percentage |

### 2. Practice with feedback

- Type answers with your device keyboard or use the visible **Submit** button.
- See **You** and **Bot** progress bars as the drill advances.
- Build a **combo** after three consecutive correct answers.
- Get a contextual hint after a five-second stall or a repeated miss on a recently missed pattern, when an applicable hint is available.
- Review the correct answer after a miss before moving on.

### 3. Understand the result

The results screen brings together your score, accuracy, timing, bot-race outcome, and missed questions. When there are mistakes to review, **Explain my mistakes** lets you request an AI explanation with concrete techniques and worked examples.

### 4. Build a practice habit

The Stats page shows practice streaks, accuracy trends, average time by operation, and personal bests. The Techniques page offers a compact library of shortcuts to bring into your next drill.

**Explore:** [Configure a drill](https://mentalmathtrainer.lovable.app/practice) · [View stats](https://mentalmathtrainer.lovable.app/stats) · [Learn techniques](https://mentalmathtrainer.lovable.app/how-it-works)

## Privacy and AI: the important distinction

**Practice progress is local. AI feedback is optional and uses an online service.**

- Session history, streak data, personal bests, and adaptive pattern statistics are stored in `localStorage` on the current browser and device.
- The most recent result and cached AI explanations are stored in `sessionStorage`.
- Progress does **not** sync across devices or browsers. Clearing browser storage can remove it.
- AI feedback is requested only when the learner clicks **Explain my mistakes**. The request includes the drill configuration and score, up to 30 current missed questions and answers, up to 20 earlier misses from the same operation, and up to 10 weaker-pattern statistics.
- AI requests go through a server function using **Lovable AI Gateway**. They require online access and available Gateway credits.
- AI explanations can be imperfect; use the arithmetic review to check them.

“Local progress” should not be read as “the website makes no network requests.” Loading the site, platform analytics, and optional AI feedback are separate from local practice storage.

## Under the hood

| Layer               | Technology                                                    |
| ------------------- | ------------------------------------------------------------- |
| Application         | TanStack Start with React 19                                  |
| Navigation          | TanStack Router, file-based routes                            |
| Language            | TypeScript                                                    |
| Styling             | Tailwind CSS v4; Cloud White OKLCH tokens                     |
| Typography          | Sora + Manrope                                                |
| Charts              | Lightweight custom SVG visualizations                         |
| Practice storage    | Browser `localStorage` and `sessionStorage`                   |
| Optional AI         | `@lovable.dev/ai-gateway` through a validated server function |
| Development tooling | Bun + Vite                                                    |

### Adaptive practice, without AI calls

The drill engine generates questions from arithmetic patterns. Pattern selection uses recent accuracy to give weaker skills more weight, adds weight to recently missed patterns, and reduces it after a run of correct answers.

This is **pattern-weighted practice**, not a calendar-based spaced-repetition scheduler. The engine also tracks prompts within a session and retries duplicate draws. Because retries are bounded, exact non-repetition is not guaranteed when a question pool is constrained.

### The bot is a benchmark, not another player

The pacer uses a fixed time per question: **6 seconds on Easy, 4 seconds on Medium, and 3 seconds on Hard**. It is not an AI opponent or a multiplayer match.

## Run locally

### Prerequisites

- [Bun](https://bun.sh/) installed.
- A copy of this repository.

From the repository root:

```bash
bun install
bun run dev
```

Open **http://localhost:8080**.

Core drills do not require an account or an AI credential. The optional coach requires a server environment configured for Lovable AI Gateway; do not put private credentials in client code or commit them to the repository. A standalone clone should not be assumed to inherit the hosted project's AI access.

### Available commands

| Command           | Purpose                              |
| ----------------- | ------------------------------------ |
| `bun run dev`     | Start the development server         |
| `bun run build`   | Create a production build            |
| `bun run preview` | Preview the production build locally |
| `bun run lint`    | Run ESLint                           |
| `bun run format`  | Format the project with Prettier     |

Deployment configuration must support TanStack Start server functions if you want the AI coach. The hosted product is published through Lovable.

## Repository map

```text
src/
├── routes/
│   ├── __root.tsx              # Shared document and root layout
│   ├── index.tsx               # Product landing page
│   ├── practice.index.tsx      # Drill configuration
│   ├── practice.session.tsx    # Questions, input, hints, and race HUD
│   ├── results.tsx             # Session summary and mistake review
│   ├── stats.tsx               # Practice history and progress
│   └── how-it-works.tsx        # Mental math techniques
├── lib/
│   ├── math.ts                 # Pattern-based question generation
│   ├── adaptive.ts             # Pattern weighting and duplicate retries
│   ├── hints.ts                # Technique-based contextual hints
│   ├── progress.ts             # Browser progress storage
│   ├── coach.ts                # Client-safe AI input schema and payload
│   └── coach.functions.ts      # Server-side AI coach request
├── components/
│   ├── AppHeader.tsx           # Brand and navigation
│   ├── ProgressCharts.tsx      # SVG progress charts
│   └── CoachFeedback.tsx       # Optional AI feedback interface
└── styles.css                 # Fonts and semantic design tokens
```

## Testing and feedback

The following checklist is a **manual validation guide**, not a claim that every scenario passes on every device:

- Start a drill for each operation and difficulty combination; confirm the questions match the configuration.
- Exercise 10-, 25-, and 50-question sessions, checking for repeated prompts.
- Check hint behavior after a stall and after repeated misses on the same pattern.
- Test pressure-mode timeouts, correct answers, and wrong-answer review.
- On iOS and Android, check answer submission, keyboard continuity between questions, and visibility of the progress bars.
- Complete a drill and end another early; verify scores, answered counts, race outcomes, and time units.
- Record multiple sessions and check charts, personal bests, and day-to-day streak behavior.
- Request AI feedback and check successful responses, cached explanations, and unavailable-service messages.

### Report a bug

Use the repository's **Issues** tab and include:

1. What you expected and what happened.
2. Steps to reproduce, including operation, difficulty, session length, and timer setting.
3. Device, operating system, and browser version.
4. A screenshot or recording if helpful—without sensitive information.

### Contribute

Discuss significant product changes in an issue before opening a pull request. Keep changes focused, include reproduction or validation steps, and preserve local progress storage and explicit opt-in AI feedback. Never include secrets or private learner data.

### License

No license file is currently included in this repository. Public source visibility is not a grant of reuse rights; licensing terms need to be established before treating the project as open-source software.

---

<div align="center">

**Less friction. More practice. A clearer next step.**

[**Start your next drill →**](https://mentalmathtrainer.lovable.app/practice)

</div>
