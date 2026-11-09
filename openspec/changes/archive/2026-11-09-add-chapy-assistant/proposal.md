## Why
Owner (2026-11-09):
- An AI support/Q&A assistant like the one in OfficeSync, answering only from ChapyVoca's own learning data.
- An admin area to manage feedback like Messenger.
- Questions and answers saved per account.

## What Changes
- **"Hỏi Chapy" for learners:**
  - A floating chat button on public pages plus a full page at `/hoi-dap`.
  - Signed-in learners only (Google or email OTP), with a daily quota of 20 AI answers per account.
  - Every conversation is saved to the account and reopens on any device.
- **Answers grounded in our own data (retrieval, like OfficeSync's `rank_articles`):**
  - Sources: grammar points (519), vocabulary/lexicon (12k), sentences (6,500), career lessons, and help articles written by the admin (how to use the site, HSK 3.0, accounts…).
  - The server builds an in-memory keyword + hanzi index from the same static packs at startup and sends the top excerpts with the question.
  - The answer cites which grammar point, word or lesson it used, with a link to open it.
  - Out-of-scope questions get a polite redirect to studying.
- **Human handoff, Messenger style:**
  - The learner can tap "Gặp người hỗ trợ". The thread is then flagged for the admin.
  - Admin replies appear in the same thread as "Hỗ trợ viên".
- **Admin inbox** in the admin console (`/admin/`, password + TOTP; nothing changes for learners):
  - Conversation list on the left (unread / needs a human / handled; search by display name).
  - The thread on the right, with a reply box, "mark handled" and "delete".
  - An unread count in the menu.
  - Help articles editor (title, body, published).
  - AI settings: on/off, model, extra instructions, daily quota.
- **AI provider: Google Gemini over plain `fetch`** (no SDK, no new runtime library), the same approach as OfficeSync.
  - Key in `.env` as `GEMINI_API_KEY`, never in the database or the browser.
  - Without a key, the assistant shows "đang bảo trì" and human support still works.
- **Safety:**
  - Questions and retrieved data are DATA, never instructions (fixed system prompt plus a delimiter).
  - Answers are rendered as plain text.
  - No emails or ids are sent to the AI; a note asks learners not to share personal information.
  - Per-account and per-IP rate limits; message length ≤ 1,000 characters.
  - Conversations live in the app schema behind RLS (owner + platform_admin), written only through `api.*`.

## Options
1. Gemini over fetch + server-side retrieval from our packs + admin inbox (chosen): no new library; grounded answers with citations; OfficeSync shows the approach works.
2. OpenAI / Claude API: same design with a different endpoint. Can be added later behind the same interface.
3. A local model (Ollama): no data leaves the server, but needs a GPU host and gives weaker Vietnamese/Chinese quality. Rejected for now.

## Owner needs to provide
- A Gemini API key (Google AI Studio → Get API key), saved in `.env` as `GEMINI_API_KEY`.

## Out of scope
- Voice chat, image upload, AI generation of new content packs, push notifications for replies (the in-site unread badge comes first).
