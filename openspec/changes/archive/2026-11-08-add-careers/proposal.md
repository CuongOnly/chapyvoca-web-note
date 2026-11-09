## Why
Owner (2026-11-09):
- Use himichinese.com as a reference for layout and logic, but keep ChapyVoca's own identity.
- Only add what we do not have; do not change what exists.
- First: "Học theo nghề nghiệp" (Chinese by career). The owner fills the data later.

## What Changes
- **`/nghe-nghiep`:** a grid of 12 career cards.
  - Each card shows an icon, the Vietnamese and Chinese titles, a summary, the suggested HSK level and the number of lessons, or "Đang soạn" when there are none yet.
  - Careers: sales & customer care, office & admin, e-commerce, import-export & logistics, restaurant & hotel, tourism & guiding, manufacturing, accounting & finance, IT, healthcare, interpreting & assistant, education.
- **`/nghe-nghiep/<career>`:** the career's numbered lessons.
- **`/nghe-nghiep/<career>/<lesson>`:** the scenario plus 4 tabs:
  - **Vocabulary:** listen to each word.
  - **Phrases:** listen, plus speaking practice with tone correction.
  - **Dialogue:** A/B bubbles, pinyin and meaning can be toggled, listen to each line.
  - **Practice:** pick the meaning; +5 XP per right answer, positive only.
- **Entry points:** a "Học theo nghề nghiệp" card and chip in Góc học tập, plus the footer sitemap. The header menu is unchanged; a 6th item broke the layout at 1280 px.
- **Data:** static packs (same pattern as the other Chinese packs).
  - `public/packs/zh/careers/index.json`
  - `public/packs/zh/careers/<career-id>.json`
  - Zod schema `career-pack.schema.ts`.
  - One sample lesson ("Bán hàng · Chào đón & tư vấn khách") shows the whole flow.
  - The repo test checks every pack the owner adds.

## Data format for the owner
- **`index.json`:**
  - `{ v: 1, kind: "career-index", items: [{ id, title, titleZh, icon, color, summary, level, lessons: [{ id, title, titleZh, summary }] }] }`
  - `id`: lower-case slug, letters, digits and `-`, at most 40 characters.
  - `color`: sky, coral, orange or grass.
  - `level`: 1–6 or 7-9.
- **`<id>.json`:**
  - `{ v: 1, kind: "career", id, lessons: [{ id, scenario, vocab: [[hanzi, pinyin, meaning, wordType]], phrases: [[hanzi, pinyin, meaning]], dialogue: [{ speaker: "A"|"B", zh, pinyin, meaning }] }] }`
  - A lesson needs at least 4 words for the practice tab.
  - Limits: 60 careers, 60 lessons per career, 200 words/phrases and 80 dialogue lines per lesson.

## Roadmap (from the reference site, things we do not have yet; each is its own change)
1. Lộ trình học: a step-by-step path per HSK level, combining what already exists.
2. Luyện viết chữ Hán: stroke order and tracing (needs stroke data + an ADR for the library).
3. Luyện gõ pinyin: a typing game.
4. A "luyện tập theo kỹ năng" block on the home page (Nghe / Nói / Viết / Gõ).
5. Notification bell and support/feedback button.

## Options
1. Static packs + client routes (chosen): same as the other Chinese packs, works offline, and the owner can edit JSON directly.
2. Store careers in the database with an admin editor: more flexible, but larger. Can come later on top of the same schema.

## Out of scope
- Real content for 11 careers (owner), photos per career (owner design), admin editor.
