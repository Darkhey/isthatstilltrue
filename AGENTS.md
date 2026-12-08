# Architecture

- Retired-alias fact workloads use the server-only `_shared/fact-ai.ts` Gateway SDK boundary, consuming typed streams before existing JSON parsing; this preserves public response contracts without inference deadlines or unsafe transport replays.
- Explicitly budgeted fact calls disable model reasoning to reserve their unchanged token budgets for visible output; live migration tests showed default reasoning could truncate facts.
- Editorial fact pages share typed content and a pure article renderer with a Vite static-page plugin; this delivers question-specific HTML and metadata to non-JavaScript crawlers without changing the app stack.