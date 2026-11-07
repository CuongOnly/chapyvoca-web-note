## Why
The owner wants SyncLearn's Chinese learning content inside ChapyVoca (ADR-0015). It covers vocabulary, measure words, separable verbs, business vocabulary, communication sentences, grammar and daily reading. The content must be available offline and must never be trusted blindly.

## Options
1. **Static same-origin JSON packs, validated with Zod (chosen).** No server is needed, the packs work offline through the service worker, and they are re-buildable from the export.
2. Load the data into PostgreSQL and serve it through api.*/report.*. This needs the server for every read and does not fit local-first self-study.
3. Bundle the data into JS. This would blow the JS budget (about 14 MB).

## What Changes
- **Schemas:** `schemas/src/zh/zh-pack.schema.ts` holds the manifest, the vocabulary index and detail chunks, sentences, grammar and readings. It uses strict tuples with size limits.
- **Tools:**
  - `pnpm content:zh <export>` runs the deterministic pack builder.
  - `zh-export.py` is the export script; it runs inside OfficeSync+ and reads no secrets.
- **Packs:** 77 packs plus a manifest in `app-classroom/public/packs/zh/` (12,567 / 6,500 / 519 / 1).
- **Loader:** `@classplay/content/zh` contains:
  - `createZhPacks`: same-origin fetch, size limit, `parseWith` and Zod, a small LRU cache and Result errors;
  - `parseExamples`, which handles both "•" triples and [Ghép]/[Tách] lines;
  - toneless search.
- **PWA:** runtime cache (StaleWhileRevalidate) for `/packs/`.

## Impact
- Standards: SEC-07, CC-05, ALG (LRU), PERFORMANCE §8 (separate barrel, no Excel reader in the home chunk).
- ADR-0015.
