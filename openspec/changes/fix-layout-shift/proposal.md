# Proposal

## Why

Owner 2026-11-18: "mỗi khi bấm thì giao diện lại bị lỗi bị xô đi khi bấm hãy kiểm tra lỗi này toàn bộ ở các layout". A click audit (14 pages × desktop 1280 / phone 390, up to 30 buttons per page, page reloaded before each click; measured the clicked button's own movement and the browser's layout-shift entries for 0.7 s) found:
1. HSK level chips (every learning corner, Luyện dịch, Ôn tập): the list is replaced by a one-line "loading" message, the page collapses and the footer jumps (layout shift up to 0.53).
2. Filters that leave nothing ("Đã học", "Cần ôn", "Chỉ mục có sao"): the list collapses; the count label changing length moved the "Chỉ mục có sao" toggle 17 px.
3. 🎤 on a sentence (Mẫu câu): the row was flex, so the practice box became a new column and pushed the mic button 60–205 px; rows also grew on scroll because `contain-intrinsic-size` under-estimated them.
4. Word detail dialog: centred, so it jumped when examples loaded.
5. "Từ vựng hôm nay" flip card: the back was added below the front.
6. Mic buttons (Luyện dịch / Luyện nói): label width change and the status text joining the centred row.
Also found while reading server logs: the built server (`dist/main.js`) resolved the default Chinese packs folder outside the repo, so every HSK 3+ pack request returned 404.

## What Changes

- Loading state holds about one screen of height; empty filtered lists show a dashed "Không có mục nào khớp bộ lọc này." box with a minimum height; the count label has a fixed width.
- Sentence rows use a fixed-area grid (sentence | buttons, practice box on its own row); `contain-intrinsic-size: auto 104px`.
- Word dialog anchored near the top.
- Flip card: hint and back share one grid cell (constant height).
- Mic: fixed-width button and one reserved status line (hint → listening → heard words → error).
- Server: `defaultPacksDir()` walks up to `05-source/`, works from src and dist (tested).
- Kept: the study-board tab "lift" (transform only, by design); content that intentionally appears on click (show pinyin / translation, starting a game).
