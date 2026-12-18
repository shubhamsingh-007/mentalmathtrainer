<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Project rules
- AI calls go through `@lovable.dev/ai-gateway` inside a `createServerFn` in `src/lib/*.functions.ts`, with a strict zod input schema in a sibling client-safe `.ts` file. Why: the server function is public (no accounts), so the schema is what keeps it from being used as a general AI endpoint.
- Progress and stats stay in browser storage; only data the user explicitly sends (e.g. the AI coach button) leaves the device. Why: the app is advertised as local-only.
