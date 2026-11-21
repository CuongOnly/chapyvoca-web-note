## ADDED Requirements

### Requirement: Starter learning section before HSK 1
The learning zone SHALL present a "Mở đầu" (`/hoc/mo-dau`) section before HSK 1 covering Pinyin (21 initials, 36 finals, tones, and tone sandhi rules), 50 foundational radicals with Hán Việt and HSK 1 examples, and 8 basic strokes with 7 stroke-order rules, loaded on demand from `/packs/zh/starter.json` and validated with Zod.

#### Scenario: Beginner explores Pinyin, radicals, and stroke order before HSK 1
- **WHEN** a learner opens `/hoc/mo-dau` (or clicks "Mở đầu" before HSK 1)
- **THEN** the app SHALL load and validate `/packs/zh/starter.json`, display the Pinyin & Tones tab by default, and allow switching to the 50 Radicals tab (with search filter) and the Strokes & Order tab
