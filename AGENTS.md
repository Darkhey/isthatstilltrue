# Architecture

- All AI calls go through `supabase/functions/_shared/fact-ai.ts` to Anthropic Claude with the project's own `ANTHROPIC_API_KEY`; the owner chose their own key over built-in models. The chat stream is re-emitted in OpenAI SSE format so the client parser stays unchanged.
- Claude requests never send `temperature` (current Sonnet models reject it), and fact budgets are sized for Claude's longer output; smaller budgets truncated facts in live tests.
- Editorial fact pages share typed content and a pure article renderer with a Vite static-page plugin; this delivers question-specific HTML and metadata to non-JavaScript crawlers without changing the app stack.- Fact sets are cached per country+year in `cached_facts` (120-day TTL) only when complete (8) with avg quality ≥ 0.7 (`enhanced-fact-generator/cache-gate.ts`); a fact report clears that set via trigger. Why: instant repeat visits without serving weak sets.
- Graduation years before 1900 use the era prompt in `enhanced-fact-generator`: each fact carries `believedSince` (must be ≤ graduation year, see `era.ts`) and gets no backfill from the modern myth pool. Why: no anachronistic facts for old eras.
- The loading screen entertains with a client-side mini quiz and progress steps instead of extra AI calls. Why: single-request rule.
- Short one-line AI tasks (quick fact) use `CLAUDE_FAST_MODEL`; fact sets, chat and quiz use `CLAUDE_MODEL`. System prompts are sent with prompt caching. Why: speed and cost.
