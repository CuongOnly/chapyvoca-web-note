## Why
Owner (2026-11-13):
- Selecting a word, a sentence or a passage should show its pinyin, its translation and related information.
- Only in dialogues and practice passages.
- "Absolute accuracy" is required.

## What Changes
- **Select to gloss** in the career dialogues and phrases, Mẫu câu, Luyện nói and Đọc mỗi ngày:
  - **Whole sentence or passage selected:** the lesson's own authored pinyin and translation.
  - **Part selected:** pinyin cut from the authored pinyin. `alignPinyin` maps every syllable to its character, with backtracking over the possible readings of each character (pinyin-pro), joined syllables, digits read aloud, erhua and apostrophes. The touched words are always shown whole, from the reading's own glossary first, then the system dictionary (pack lexicon plus admin words). The authored translation of the whole sentence is shown as context.
  - **No machine translation.** When the authored pinyin cannot be aligned, the panel shows automatic pinyin labelled as such. Words missing from the dictionary are labelled "chưa có trong từ điển".
  - If the text on the page does not match the stored data, nothing is shown, so the panel never guesses.
- Dictionary words in sentences are now `span role="button"` instead of `<button>`, so they can be selected; keyboard Enter/Space still works.
- **Data quality:**
  - The repo gate aligns all 6,509 sentences, dialogues and readings and ratchets mismatches (baseline 223).
  - `09-docs/content/zh-pinyin-audit.md` lists the 223 source pinyin errors, with suggestions, and measures dictionary coverage (65.8% of characters are covered).

## Options
1. Authored data + system dictionary + alignment, no machine translation (chosen): the only way to be exact. Gaps are labelled, not guessed.
2. Machine translation (Gemini) for any selection: convenient, but cannot be exact. Rejected.
3. Buy or import a full Chinese–Vietnamese dictionary: needs an owner decision on source and license; follow-up.

## Out of scope
- Filling the dictionary (owner/admin), fixing the 223 source pinyin errors (owner, via the audit list).
