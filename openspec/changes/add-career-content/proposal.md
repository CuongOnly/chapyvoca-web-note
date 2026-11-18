# Proposal

## Why

Owner 2026-11-18: "áp dụng các ví dụ đã có trong Workbook2_HSK2-4_updated.xlsx VÀ ĐSDS.xlsx lọc ra theo chủ đề và áp dụng vào phần Học theo nghề nghiệp đầy đủ theo toàn bộ ví dụ hãy hiện thị đẹp rõ ràng trong admin vì sau này phần này sẽ được update thường xuyên". The career section had 12 careers but only one hand-written lesson; the admin console had no way to see or change it.

## What Changes

- **Content.** `careers-topics.json` defines 31 lessons over the 12 careers (Vietnamese and Chinese titles, scenario, Chinese keywords, Vietnamese meaning keywords, and a glossary for business words missing from the HSK lists). `pnpm content:zh-careers <ĐSDS.xlsx>` builds the packs:
  - Vocabulary is the keywords plus every ĐSDS word whose meaning matches the lesson. Each ĐSDS word goes to the first matching lesson. Pinyin comes from the project dictionary when the word is listed there; otherwise the notebook pinyin is used if it aligns with the characters; otherwise a glossary meaning is used with automatic pinyin. Nothing is guessed.
  - Phrases are every example sentence that contains a lesson word: from the vocabulary examples (which include the Workbook2 sentences), the sentence packs and the notebook. Sentences matching more lesson words come first. Each sentence appears in only one lesson per career.
  - The hand-written "Chào đón khách" lesson is kept as written.
  - Result: 31 lessons, about 640 words and about 13,800 phrases (all matches; the per-lesson phrase limit is raised to 1,500).
- **Learner page.** Phrases show 30 at a time with "Xem thêm"; the dialogue tab is hidden when a lesson has none. Content comes from the server first (static pack plus admin edits) and falls back to the static pack when offline.
- **Admin edits.** `app.zh_careers` (V0008) stores admin edits. One row is one career: it overrides the static career with the same id, and a new id adds a new career at the end. `api.admin_set_career` saves a row, `api.admin_reset_career` deletes it, both audited; `report.zh_careers` is public read.
- **API.**
  - Public: `get-careers`, `get-career` (cached 60 s; the cache is dropped on every save).
  - Admin: `get-admin-careers`, `get-admin-career`, `export-career` (Excel of one career, or a template), `import-career-preview` (problems by sheet and row, before/after counts, lessons added/changed/removed), `import-career-apply` (the server re-reads the file), `admin-reset-career`.
- **Excel.** One file per career, with sheets Hướng dẫn · Nghề · Bài · Từ vựng · Mẫu câu · Hội thoại and Vietnamese headers. The usual file limits apply (zip-bomb check, formulas refused).
- **Admin page "Học theo nghề nghiệp"** shows:
  - a 4-step guide and a template download;
  - an Excel import with preview;
  - career cards (colour, Bản gốc / Đã sửa with time, counts);
  - the detail of one career: lessons as open/close blocks with word, phrase (search, 50 per page) and dialogue views, plus Download Excel and Restore original.
