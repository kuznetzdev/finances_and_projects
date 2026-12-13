# Static task search implementation plan

Goal: finish PR 45 and add fast, understandable search on the existing static site.
Architecture: one small local ranking engine, a curated finance alias table, a search entry for fixed cases and generator templates. No API, keys, model, vector database, remote query processing or build-time model download. GitHub Actions runs verification and publishes the static site.
Tech stack: existing ES modules, Node test runner, existing Playwright CI.

## Constraints
- Preserve all financial content, answers, identifiers and progress-storage keys.
- Exact IDs and technical abbreviations outrank approximate matches. FCFF/FCFE and CFO/CFI/CFF are distinct.
- Search only titles, task conditions and metadata, never solutions.
- Keyboard, mobile and dark-mode support; typing must not reset an active answer.
- Keep all existing checks; remove temporary source snapshot before merging.

## Tasks
1. Reproduce the old PR failure. The log shows the floating-action fixture no longer scrolls both normal actions out of reach after the layout reduction. Make the long-task fixture explicit and verify its geometry before testing the shortcut. Do not remove the assertions.
2. Add failing tests for bank search: Russian word forms, multiword order, typos, colloquial queries, exact identifiers, finance acronym boundaries, group scoping, empty/irrelevant/oversized input.
3. Implement a precomputed field-weighted index with conservative suffix normalization, bounded single-edit matching and curated phrase expansion. Reuse it in availableCases; preserve original order for empty input and existing random-choice contract.
4. Add unified task catalog and an independent, compact search control outside the replaceable #content. Native links use existing routes; existing filters and answer forms remain unchanged. Add result type, title and a factual match reason. No fake confidence percentages.
5. Verify every task ID, representative query relevance, absence of solution text, performance and DOM safety. Extend existing desktop/mobile CI with search scenarios, offline-query checks and screenshots.
6. Run unit/preflight/financial/browser checks, inspect rendered evidence, update PR with results. Re-read head and check status, then merge the tested commit with an expected-head guard. Verify main and deployment separately.

## Execution notes
- Baseline: 259 Node tests pass. The existing browser fixture fails in CI after UI compaction; local Chromium navigation is blocked by runtime policy, so rendered QA runs in the existing GitHub Actions harness.
- Ruling: the ordinary payback query belongs in unified-catalog tests. No fixed case has a payback title; the generator has valuation-payback and a-dpp. Do not invent a fixed-bank match.
- Use the existing generator once per template at a fixed seed for its real title and question labels, not for computed answers or numeric stories.
