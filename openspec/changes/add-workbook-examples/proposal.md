# Proposal

## Why

Owner 2026-11-18: "Workbook2_HSK2-4_updated.xlsx có thể update thêm các ví dụ này vào từ vựng ngẫu nhiên thay nhau hiện thị, và thêm vào phần luyện tập mở rộng thêm". The workbook holds 18,465 example sentences for 11,091 vocabulary rows (7,607 distinct words); most were not in the packs yet. Half of the blocks are written on one line ("中文 pinyin nghĩa") and many pinyin lines are run together ("Wǒàiwǒdejiārén."), which the translation drill would turn into one giant tile.

## What Changes

- New tool `pnpm content:zh-workbook <file.xlsx> [--dry]` (`00-bootstrap/30-tools/content/zh-workbook*.mjs`): reads the first sheet, splits each "✍️" block (three lines or one line — the pinyin span is the shortest one that aligns with the characters), checks every pinyin against the characters with the app's `alignPinyin` (wrong or missing syllables → sentence dropped, never guessed), keeps the author's word spacing or, when run together, spaces it by the project dictionary (longest match) keeping tones and capitals, gives a polyphone word (还 hái/huán) only the examples with its reading, skips sentences already present and leaves the separable-verb deck (Ghép/Tách pairs) unchanged. It appends to the example text of the detail packs (the single source), then rebuilds the split example packs and the practice packs.
- Result: examples 22,420 → 41,535; translation drill "example" sentences 19,302 → 35,528 (HSK 1–4 two to three times larger); 337 workbook sentences rejected for pinyin that does not match.
- Word card: words with more than three examples show three, starting at a random one, with a "🔀 Ví dụ khác · n câu" button on the heading row that rotates through the rest (the button does not move).
- Home study board and review cards show a random example instead of always the first.
- `alignPinyin` gains an optional `keepCase` flag (proper nouns).
