# AI alias migration verification

- Replaced five retired Gemini 2.5 Flash aliases with the catalog-mapped active Gemini 3.8 Flash using Gateway SDK 0.1.22. Supported Gemini 3 Flash Preview calls in chat and quiz were unchanged.
- Preserved prompts, temperatures, existing validation, category coverage, cache behavior, fallback pools, and API-enforced budgets of 4,000 / 3,000 / 150 tokens.
- Default reasoning exhausted the quick and enhanced budgets during initial tests. Disabled reasoning only on the three explicitly budgeted calls, without raising their caps. Added truncation and incomplete-stream rejection.
- Nine focused Deno tests passed, including budget preservation, stream collection, incomplete output, credit remedies, rate limits, and unknown outcomes.
- Live homepage flow (Germany, 1980, uncached seeded request) returned eight validated facts across all eight categories and rendered all eight cards.
- Quick facts returned a complete English string. Single-fact checking returned structured correction and sources for the glass claim. School memories returned its existing structured result for Eton/Windsor/1987. Legacy generation returned eight facts on an uncached United Kingdom/1987 request.
- Cloud functions were deployed. The website was not published.
- Gateway records confirm Gemini 3.8 Flash and SDK usage. Records are labeled cancelled/499 despite complete output: the inspected main-facts stream includes `finish_reason: stop`, usage, and `[DONE]`; SDK 0.1.22 returns at `[DONE]` and cancels its underlying reader in cleanup. Completion was independently verified through Cloud logs and the UI, not inferred from that status label.
- Main-facts Cloud log: `Final: 8/8 facts (target enforced: true)`. Legacy log: `Final result: 8 facts`.
- This verifies migration and contracts, not every generated historical assertion. Existing source-validation limitations in the legacy generator and German chat content were not changed by this scoped request.
- Model pricing is 3 input / 15 output credits per million standard text tokens. Existing aliases already mapped to this successor, so direct naming does not itself change effective model pricing. No confirmed future outage date was found.