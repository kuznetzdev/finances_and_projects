# Static task search

The search runs entirely in the browser. GitHub Actions tests the code and GitHub Pages publishes ordinary static files. No server, API keys, embedding service, vector database or model download is used. No runtime dependency was added.

`site/engine/search.js` ranks precomputed title, topic and condition tokens. It normalizes case, Unicode and Russian word endings, handles word order, one-edit spelling errors and wrong keyboard layout, and recognizes curated financial phrases from `site/data/search-concepts.js`. Exact IDs lead; distinct financial acronyms and multipliers remain separate. All meaningful query groups require evidence. This is a deterministic retrieval aid, not a neural model or unrestricted natural-language understanding.

`site/engine/task-search.js` combines the fixed bank with generator types. Each generator is inspected once at a fixed seed for its real title and question labels; answers, explanations and numeric stories are not indexed. Search loads lazily, at the first nonempty query. The bank's existing filter uses the same ranking engine. Empty bank filters preserve original order. Unified search starts empty; type/exam scopes never broaden silently.

`site/features/task-search-ui.js` binds an independent disclosure outside `#content`; typing does not replace the active exercise or change its answers or progress. It uses ordinary task links, DOM text nodes, keyboard navigation and optional session-scoped query preferences. The initial index download requires connectivity; subsequent queries do not. This does not make full-page navigation or the entire site offline-ready.

## Verification

- `npm test`: search ranking, all fixed/generator IDs and routes, phrase examples, typos, Russian forms, keyboard layout, scopes, short acronym boundaries, irrelevant/oversized input and UI structure.
- `node scripts/smoke-search.mjs`: desktop/mobile/dark rendering, draft/progress preservation while typing, exact task navigation, keyboard controls, disabled session storage, offline queries, unsafe text input and browser latency. Performance is measured on CI, not claimed for all phones. The CI P95 latency ceiling is 100 ms, excluding the deliberate 100 ms input debounce and the initial module download.
- Existing financial verification, all-case browser checks and original UI smoke tests remain enabled.

## Maintenance and limits

Add only true equivalent names to `terms`; put ordinary-language retrieval hints in `queries`. Related metrics are not automatically synonyms. Add representative regression queries before extending vocabulary. Condition text can contain incidental terms, so ranking quality is heuristic. The interface shows match reasons, never made-up confidence percentages. Search queries are not transmitted to an external service.
