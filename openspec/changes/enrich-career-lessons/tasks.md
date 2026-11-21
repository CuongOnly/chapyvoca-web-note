# Tasks: enrich-career-lessons

## Files
- 00-bootstrap/30-tools/content/careers-dialogues.json
- 00-bootstrap/30-tools/content/zh-careers-lib.mjs (attachDialogues)
- 00-bootstrap/30-tools/content/zh-careers.mjs
- 05-source/frontend/app-classroom/public/packs/zh/careers/*.json
- 06-testing/60-repo-gates/zh-careers.test.ts

## Tasks
- [x] Soạn `careers-dialogues.json` (hội thoại A/B chuẩn cho 11 nghề còn thiếu → đủ 12/12 nghề).
- [x] Gắn hội thoại trong bước dựng (`attachDialogues`), bỏ script áp riêng để dựng lại không mất hội thoại.
- [x] Bổ sung assertion trong `06-testing/60-repo-gates/zh-careers.test.ts`: mọi nghề trong 12 nghề đều có ít nhất 1 bài có `dialogue.length >= 6`.
- Check: `pnpm vitest run --project repo 06-testing/60-repo-gates/zh-careers.test.ts`

## Phase log
- [x] plan · 2026-11-21 · M4 của `add-zh-cms-and-starter` (Option A: kho hội thoại A/B cho đủ 12/12 nghề nghiệp).
- [x] build · 2026-11-21 · Đã soạn và áp 11 hội thoại A/B chuyên ngành (đủ 12/12 nghề) + bổ sung kiểm tra trong `zh-careers.test.ts`.
- [x] review · 2026-11-21 · Hội thoại gắn trong bước dựng `pnpm content:zh-careers` (`attachDialogues`) thay cho script áp riêng — dựng lại từ ĐSDS không còn xoá hội thoại; test chặn khoá hội thoại gõ sai mã nghề/bài.
