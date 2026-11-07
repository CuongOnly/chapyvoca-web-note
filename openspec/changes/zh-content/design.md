## Interfaces
- `createZhPacks(fetcher?) → ZhPacks` with methods `manifest`, `vocab(deck, level)`, `detail(word)`, `sentences(level)`, `grammar(level)` and `readings()`. Every method returns `Promise<Result<…, "network" | "too_large" | "invalid">>`.
- `ZhVocab.part` = the index position / 500 = the detail chunk. Index and detail chunks keep the same order (sorted by id), and the builder test pins this.
- Levels are normalised to "1".."6" and "7-9" (from "HSK 7", "8", "9" and "7–9").

## Reuse
- `parseWith` (poison keys, depth and size guard) and `Result` from schemas.
- `public/` static serving and the vite-pwa config.

## Files
See tasks.md.
