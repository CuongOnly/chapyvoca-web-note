# Proposal

## Why

Owner 2026-11-18: "phần lớp học đang lỗi tạo câu hỏi nhưng không hiện thị, không có lịch sử các câu hỏi vừa tạo … và phần lớp học không được đẹp lắm". Reproduced: a teacher who picks a game first and then writes a question saves it ("Đã lưu 1 câu"), but the running game never sees it (no "Câu tiếp" button); the question card only showed a count, never the questions.

## What Changes

- `app/question-events`: the question bank announces every save / import / delete; a running session reloads the bank (images first), overlay games get the new deck at once, games that read questions only at mount (`requiresKinds`) are remounted.
- Question card: "Câu hỏi đã lưu" list, newest first (ids carry a base36 timestamp like imported ones), kind chip, prompt (2 lines), answer summary, picture count, "Mới" badge on what was just saved, two-step delete, first 5 + "Xem tất cả".
- `QuestionRepo.remove(ids)` (memory + Dexie, contract-tested).
- Setup panel polish: accent bar and bold titles on cards, buttons in equal-width grids, games as larger tiles with a clear selected state, "Soạn câu hỏi" as the primary action; editor targets 48 px.
