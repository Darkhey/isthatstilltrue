## Goal
Stop the modern fact generator from returning sets where multiple facts cluster in the same subject bucket. Force a single re-prompt when diversity fails.

## Where
`supabase/functions/enhanced-fact-generator/index.ts` only. No frontend, no DB.

## Change

After `parseFactResponse(...)` and before the per-fact validation loop, add a `checkCategoryDiversity(facts)` step:

- Normalize each fact's `category` to one of the 8 buckets (Science, History, Geography, Health, Tech, Math, Language, Culture) via simple keyword match (reuse the logic shape from `getCategoryPillClass` on the frontend).
- Count occurrences. If any bucket appears more than 2 times **OR** fewer than 5 distinct buckets are represented, mark the set as non-diverse.
- On non-diverse + first attempt: re-call the AI ONCE with an appended instruction "Previous attempt clustered in {bucket X, bucket Y}. Replace duplicates with facts from missing buckets: {list}." Re-parse. Use whichever set has better diversity.
- Skip the diversity check entirely for the historical (<1800) branch — that prompt doesn't enforce 8 buckets.

Logging: emit `✓ Diversity OK` or `⚠ Re-prompting for diversity (clusters: …)` so the behaviour is visible in edge function logs.

## Out of scope
- No change to dedup (already at Jaccard 0.45).
- No change to caching: the diverse result still gets cached normally; the seeded regenerate path also benefits because it goes through the same code.
- No change to the frontend.

## Verify
- Deploy the function, then call it via curl for `country=Germany, graduationYear=1995` (no seed). Expect 8 facts spread across ≥5 buckets.
- Inspect edge function logs to confirm the diversity log line appears.
