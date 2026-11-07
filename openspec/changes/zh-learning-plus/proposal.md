## Why
Owner (2026-11-07):
- focus on Chinese;
- listening and speaking with correction;
- more conversation practice;
- hover a word in a sentence to see its meaning, pinyin and word type;
- admins can add more words;
- use strong open-source libraries for voice.

## What Changes
- **Speaking practice** (ADR-0016):
  - Web Speech recognition (zh-CN, 3 alternatives, mic only on a learner's tap, with a visible note).
  - pinyin-pro gives contextual pinyin. The checker aligns by toneless syllables (homophones count as the same sound) and marks each character as right, wrong tone (shows both tones) or missing.
  - Positive XP only.
  - It appears in the word card, the sentence list (🎤 per sentence) and the review card back, plus a new corner, `/hoc/luyen-noi`: 6,500 sentences by level and topic, one at a time.
- **Word lookup in sentences:**
  - FMM segmentation over the project dictionary (`lexicon.json`, 12k words) plus admin words.
  - Hover, tap or Tab shows the characters, pinyin, meaning, word type and Hán Việt, with a listen button.
  - Unknown words still get pinyin.
- **Admin Chinese dictionary**, full stack:
  - `app.zh_words` with RLS; `api.admin_set_word` / `api.admin_delete_word` (audited); `report.zh_words`.
  - Contracts `admin-set-word`, `admin-delete-word` and the public `get-zh-words`.
  - Admin page "Từ điển tiếng Trung".
  - The web app caches the words offline (Zod on read).
- **Review** now covers sentences and grammar as well as the 4 decks.
- **Corner progress:** each corner shows studied and memorized counts, using id ranges from the manifest.
- **Budget:**
  - pinyin-pro sits in a lazy `pinyin` chunk with its own size-limit.
  - Unused landing components and keys were removed, keeping the JS total at 249/250 KB.

## Impact
- SEC-04, SEC-24, rule 5 (no voice in classroom mode), rule 6, MOB.
- ADR-0015 and ADR-0016.
