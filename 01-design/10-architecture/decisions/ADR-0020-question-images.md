# ADR-0020: Question images for games, confetti setting (GamePlugin contract v2)

Status: Accepted (owner, 2026-11-17: "trò chơi cho upload hình ảnh và các đoạn text bất kì … hiện thị với độ phân giải ảnh không đổi"; "mọi trò chơi đều tích hợp pháo hoa thêm cài đặt đó vào"; storage choice "kết nối Google Drive" — Drive part waits for the owner's OAuth client, see §5)
Changes: openspec/changes/add-picture-match, openspec/changes/add-lesson-pick-first
Extends: ADR-0001 (game plugin contract), rule 5 (games never fetch), rule 11 (no new runtime library)

## Context
Teachers want to write questions by hand (not only Excel) and attach their own pictures: e.g. four action photos and four English words that the class drags under the right photo. Pictures must keep their original resolution. Games may not fetch anything and receive everything through `GameContext`, which had no way to turn `MediaRef.assetId` into an image. Teachers also want confetti on every correct answer, with an on/off option.

## Decision
1. **Contract v2** (`CONTRACT_VERSION = 2`, additive):
   - `GameContext.assets: AssetPort` with `url(assetId): string | null` — synchronous, read-only. The host loads every image of the session's questions BEFORE mounting a game that needs questions (same 1.5 s wait as the question bank) and turns each into a `blob:` URL; `release()` revokes them when the session stops (rule 4).
   - `GameContext.settings.confetti: boolean` is always set by the host from the teacher option "Pháo hoa khi trả lời đúng"; games burst confetti only when it is not `false` (quiet mode and reduced motion still win).
2. **Picture questions reuse `pairs`** (no new kind): `media[i]` (kind `image`) belongs to `pairs[i]`; `pairs[i].left` is the picture's description (also its `alt`), `pairs[i].right` is the word. Without an image the game shows the left text. `media` stays ≤ 4 per question, so a picture board has 2–4 pairs.
3. **Local asset store**: IndexedDB table `assets` (Dexie v3) keeps the ORIGINAL file — never re-encoded or resized. Only PNG, JPEG, WebP and GIF (no SVG: it can carry script), ≤ 10 MB, empty files refused. Ids are `img-<uuid>` (valid `idTextSchema`). The CSP `img-src` allows `blob:` (URLs created by the page itself only).
4. **Manual editor** in the "Câu hỏi" card: multiple choice (2–6 choices, multi-line), true/false, picture–word (2–4 pairs). Drafts are validated by `questionSchema`; pictures are stored when chosen and removed again if the draft is cancelled.
5. **Google Drive backup (owner 2026-11-17: "Sao lưu Drive ở bảng thiết lập"; change add-drive-backup)**: pictures stay in the local store (offline lessons). A "Sao lưu ảnh lên Google Drive" card in the classroom setup panel copies every question picture not yet on Drive into a ChapyVoca folder, original bytes (multipart ≤ 5 MB, resumable above), marked with `appProperties.assetId` so a second run uploads nothing twice. **Controlled exception to rule 5**: the page talks to Google ONLY after the teacher clicks the button, never while presenting or while a game runs (button disabled), never from games. CSP adds exactly `script-src https://accounts.google.com/gsi/client`, `connect-src https://www.googleapis.com` and `frame-src https://accounts.google.com`. The access token lives in memory for that run only. The card is hidden when no client id is configured. Setup: the owner creates a Google Cloud project → enables the Google Drive API → OAuth consent screen (External, scope `https://www.googleapis.com/auth/drive.file` only — the app sees only files it created) → OAuth client "Web application" with the site origin(s) → puts the client id in `VITE_PUBLIC_GOOGLE_CLIENT_ID` (not a secret). The Drive step will copy a picture from the local store to the teacher's Drive (`drive.file`) and keep the local copy for offline lessons; games keep reading through `AssetPort`, so no further contract change is needed.

## Consequences
- All games and the template were rebuilt against v2; the host refuses v1 games (`contract_mismatch`).
- The host's per-game root (`.cp-game-root`) now fills the stage (`position: absolute; inset: 0`) so `block-size: 100%` inside games resolves; found while fitting the picture game to the stage.
- js-budget follows PERFORMANCE §3: game chunks are measured by size-limit, not counted in the 250 KB shell (owner choice 2026-11-17).
