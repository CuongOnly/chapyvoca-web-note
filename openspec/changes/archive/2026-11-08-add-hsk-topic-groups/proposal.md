## Why
Part 1 of `add-zh-learner-league` (owner 2026-11-08):
- Each HSK level needs clear topic groups instead of a flat list of ~270 topics.
- HSK 3.0 should be explained where learners pick a level.

## What Changes
- **8 topic groups** in `content/zh/topic-groups.ts`:
  - The groups: Chào hỏi & Giao tiếp, Đời sống & Sức khỏe, Ăn uống & Mua sắm, Đi lại & Du lịch, Học tập & Công việc, Kinh doanh & Tài chính, Khoa học & Xã hội, Văn hóa & Thành ngữ.
  - Ordered keyword rules; the repo test requires every real topic to match a rule.
- **Topic picker** in Mẫu câu and Luyện nói:
  - Group cards show an icon, "studied n/total" and a progress bar. Topic chips inside a group; "Tất cả chủ đề" is a chip.
  - Layout: 4 columns × 2 rows on desktop, 2 columns on phones.
- **HSK 3.0 note** under every level picker (learn corners + arcade setup):
  - A `<details>` with band + target words. Open → can-do line, the 4 official cumulative figures (syllables, characters, words, grammar points; GF0025-2021) and what changed from HSK 2.0.

## Options
1. Map topics on the client with a tested keyword table (chosen): no pack rebuild, no schema change, and easy to tune.
2. Write a `group` field into the packs: needs a schema change + rebuilding the packs; same result.
3. Hand-curate the 273 topics in a JSON file: precise, but a new upstream topic would break silently.

## Out of scope
- Vocabulary by topic: the source has no topic per word. Vocabulary keeps its "Bài" order.
