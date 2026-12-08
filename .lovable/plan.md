# Replace retired AI aliases safely

## Confirmed findings
- Five functions still name retired `google/gemini-2.5-flash`: main facts, legacy facts, quick facts, single-fact checking, and school memories.
- The authenticated workspace catalog maps that alias to active `google/gemini-3.8-flash`. Existing requests are already served by that supported replacement; changing the code removes reliance on the old name.
- No model-specific future outage or retirement date is confirmed by the current catalog.
- Chat and quiz use `google/gemini-3-flash-preview`, which is currently active, not deprecated, and has no expiration date. Leave those calls unchanged.
- Chat auto-scroll is already fixed and verified with real answers on desktop and mobile. A German switch was rejected because this project requires English only; existing German chat content remains outside this migration.

## Proposed change
Replace only those five retired aliases with Gemini 3.8 Flash, using the supported Gateway SDK. Keep existing prompts, temperatures, response shapes, factual validation, category coverage, fallback pools, and caching.

This needs approval because five server functions require request and streaming changes, including two existing inference timeout wrappers—not merely a model-name replacement.

## Model fit and costs
Gemini 3.8 Flash is the catalog's automatic replacement, supports the same chat endpoint and text workloads, and balances factual reasoning with fast responses. Flash Lite is cheaper but targets lighter extraction; the already-active Gemini 3 Preview offers no reason to diverge from the mapped successor.

The selected chat endpoint has zero data retention and is available in this workspace. No region restriction is shown in the catalog; verify execution during deployment tests rather than assuming a specific processing region.

Current standard text pricing is 3 credits per million input tokens and 15 per million output tokens. Because the old alias already redirects to this model, naming it directly should not change the current effective model price or behavior. Historical 2.5 Flash prices are not available in the current catalog, so no historical price comparison is claimed.

## Technical implementation
- Install the Gateway SDK, generate Gemini 3.8 Flash declarations for Deno, and inspect its native request/event types.
- Use server-side streaming calls and consume each stream to completion before existing JSON parsing; retain public response contracts.
- Preserve existing explicit output budgets (4,000 for enhanced facts, 3,000 for legacy facts, and 150 for quick facts) through supported model fields. This is alias maintenance, not an output-limit upgrade.
- Remove inference-only timer cancellation and transport replay in the two affected legacy wrappers to satisfy the SDK safety contract; leave unrelated retrieval timers unchanged.
- Handle final Gateway failures without blindly resending inference, retaining safe user-facing errors and diagnostic request IDs.
- Preserve the existing sequential diversity/top-up logic; do not introduce parallel model calls.
- Record the SDK boundary in the project's architecture guidance.

## Verification
- Add and run focused tests for preserved response contracts, explicit budgets, and failure handling.
- Deploy the five affected Cloud functions; do not publish the website.
- Verify uncached main facts return eight validated facts with category coverage; verify quick facts, single-fact checking, school memories, and the legacy facts endpoint with real inputs.
- Check Gateway logs for the exact replacement model and successful completion; inspect errors and do not automatically repeat ambiguous failures.
- Mark the AI monitoring finding fixed only after verification.

## Out of scope
No supported model replacements, language switch, chat prompt/copy changes, database changes, redesign, or website publishing.
