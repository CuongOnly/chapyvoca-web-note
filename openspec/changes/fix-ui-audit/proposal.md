# Proposal

## Why

An audit of 14 pages at 1440 px and 390 px (owner 2026-11-18: "kiểm tra các vấn đề tồn tại … tiếp tục sửa toàn bộ lỗi") found layout and usability defects: an empty band under the home map, squeezed vocabulary tiles with pinyin broken mid-word, a double-bordered search box, an orphan achievement tile, a ragged classroom setup panel, glossed words under the 48 px touch target, map stations that could stay invisible, and a classroom subject that defaulted to Math on a Chinese-learning site.

## What Changes

- Home: the map card is a column; the illustration (slice) grows to the card height.
- One-shot entrance animations marked `data-once` are exempt from the offscreen pause, so map stations never stay at opacity 0.
- Vocabulary tiles: ≥ 22rem columns (3 at 1440 px), speak/star stacked in a side column, pinyin wraps only between words; search box has one border and a full-width 48 px input.
- Profile: achievements grid 1 → 2 → 3 columns (6 corners never leave an orphan), "0 %" never wraps, summary as wide as the profile card.
- Classroom setup panel: games card spans the top, other cards flow in balanced CSS columns.
- Glossed words: ≥ 48×48 px tap area on coarse pointers.
- New subject `chinese` (Tiếng Trung), default in the question card; importer aliases; migration V0007 widens `app.class_sessions.subject`.

## Impact

- Contracts: `Subject` / `questionSchema.subject` / start-session body accept `chinese` (additive).
- Database: V0007 (run `pnpm db:apply` on deploy).
- Shell JS unchanged (CSS only, except the subject list).
