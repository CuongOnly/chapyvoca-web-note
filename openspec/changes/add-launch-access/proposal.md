# Proposal

## Why

Owner 2026-11-19: during launch, everything is free and plans are not sold. Plans open by default 30 days after release, and the admin can keep everything free or open sales now. Once sales are open, HSK 3–9 needs a plan. While free, moving up from HSK 4 needs 70% of the previous level. Finishing a part asks for a 5-star rating. A crying Chapy in the footer asks for a "bó cỏ tươi" gift: SePay, any amount, with a bowing thank-you. Support chat becomes a messenger to the admin. All explanatory copy speaks as Chapy.

## What Changes

- **Settings.** New settings, with the shared rule `isSaleOpen` used by both app and server:
  - `billing.saleMode`: scheduled / free / open;
  - `billing.saleOpensAt`: default 2026-12-19, 00:00 Vietnam time;
  - `billing.donate`;
  - `learning.unlockPercent`: default 70, 0 = off;
  - `learning.ratingPrompt`.
- **Server while sales are closed.**
  - Locked packs are served in full to everyone, guests included.
  - `get-my-access` reports unlocked.
  - `create-billing-order` returns 403.
  - The cache is dropped when an admin changes a setting.
- **App while sales are closed.**
  - Every "Mua gói" entry point is hidden.
  - The checkout page shows a Chapy message with a link to the gift page.
- **Progress gate.** HSK 4+ needs the previous level at the configured percent, counting learned main-deck words, sentences and grammar by manifest id ranges.
  - Level chips show 🔒.
  - Picking a gated level shows Chapy's reminder with a progress bar.
  - A saved gated level falls back to the highest reachable level.
- **Gifts (V0009).**
  - `app.gifts` stores gifts with code `CG…`.
  - The webhook accepts `CV` and `CG` codes; gifts take any amount (outcome `gift`).
  - Public `create-gift` returns a VietQR code with no amount; public `get-gift` returns the status.
  - The `/tang-co` page shows a crying Chapy, the QR code, a rate button, and a bowing thank-you with rising hearts and leaves once the money arrives.
  - The footer button with the crying Chapy shows only while sales are closed.
- **Ratings.**
  - Storage: `app.app_ratings` and `api.submit_rating`, for guests or learners, written through public `submit-rating`.
  - The rating dialog appears after:
    - a topic group is completed;
    - a review or translation session ends;
    - a game or career quiz is finished.
  - Picking stars shows a comment box.
  - Pressing ✕, Esc or the backdrop shows "Đánh giá tiếp / Để sau nha" instead of closing.
  - It stays quiet for 30 days after a rating and 1 day after "later".
  - The admin tab "Đánh giá & quà" shows the average, a per-star breakdown, comments and received gifts.
- **Messenger.**
  - Learners choose "Hỏi Chapy" (AI) or "Nhắn đội ChapyVoca": new `send-support-message` puts the message straight into the admin inbox as needs-human.
  - The learner page refreshes every 5 s and the admin inbox every 8 s; the admin tab title shows the unread count.
- **Chapy voice.** About 130 explanatory and error strings are rewritten as Chapy speaking to a friend: main, learn, practice, checkout, lock and delight catalogs.

## Follow-up (owner 2026-11-20)

- **Bow.** `pose-bow.svg` is rebuilt from the owner's "chappy cui chao" design: the clasped-paws deep thank-you bow on a grass mound. New effect: Chapy cries happy tears while bowing (tear streams plus falling drops, in time with the bow). It stays still under reduced motion.
- **Footer gift card.** It sits under the footer "Liên kết" column, with dark text on a cream card and a grass border; previously the text was white on white. It shows the SePay QR code right away:
  - one pending gift code per browser is reused until it is paid, so loading a page does not write to the database;
  - it loads only when the footer is near the viewport;
  - when the money arrives, Chapy bows in place.
  - Shared logic lives in `gift-model.ts`.
- **Sign-in to learn.** The learning routes need a signed-in learner (learning corner, review, schedule, translate, careers, games). Guests see Chapy's sign-in invite, and Google sign-in returns them to the same page. The server serves full HSK 3+ packs only to signed-in learners; guests get the preview.
