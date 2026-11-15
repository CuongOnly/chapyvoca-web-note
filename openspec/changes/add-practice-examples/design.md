# Design — add-practice-examples

## Data
`vocab-<deck>-<level>-e<part>.json` = `{ v:1, kind:"vocab-examples", deck, level, part, rows: [id, zh, pinyin, vi, hit, tag][] }`.
Rows grouped by word in index order; a word with no example has no rows. Limits: zh/pinyin/vi ≤ 600 chars, rows ≤ 6000.

## Interfaces
- schemas `zhVocabExamplesSchema`, `ZhVocabExamplesPack`; manifest kind enum + "vocab-examples".
- `00-bootstrap/30-tools/content/zh-examples-lib.mjs`: `examplesRows(detailRows, indexRows)` (pure; imports `parseExamples` from `05-source/frontend/content/src/zh/text.ts`), `examplesPack(deck, level, part, rows)`.
- `zh-packs-lib.mjs` `vocabPacks` emits the `-eN` pack too. `zh-examples.mjs` regenerates `-eN` from existing `-dN` + index packs and rewrites the manifest (sha256).
- content: `ZhPracticeExample { wordId, zh, pinyin, vi, hit, tag }`; `ZhPacks.examples(v): Promise<Result<readonly ZhPracticeExample[]>>`; `ZhPacks.examplesPart(deck, level, part): Promise<Result<ReadonlyMap<number, readonly ZhPracticeExample[]>>>` — Map built once per file (memo by file, dropped on error).
- app: `review-page.tsx`, `home/board-data.ts` use `examples(v)` (only the first example is shown). `word-card.tsx` keeps `detail(v)` because it also shows "cách dùng", which only lives there; one request, as before. Grammar still uses `parseExamples`.

## Reuse
`parseExamples` (text.ts), `PackCache`, `fetchPack`, manifest sha gate (06-testing/60-repo-gates/zh-packs.test.ts).

## Standards
SEC-24 (pack = DATA, size limits, strict), ALG (O(1) lookup, LRU cap), CC-05 Result, TS-02, rule 9.
