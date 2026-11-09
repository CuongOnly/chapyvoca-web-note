# ADR-0018: Chapy assistant (Gemini) grounded in our own learning data, with a support inbox

Status: Accepted (owner, 2026-11-09: AI Q&A like OfficeSync but limited to ChapyVoca data; Messenger-style admin inbox; Q&A saved per account; the owner supplied a Gemini key)
Changes: openspec/changes/add-chapy-assistant
Extends: ADR-0006 (data layer), ADR-0015 (Chinese zone), ADR-0017 (learner accounts)

## Context
Learners need answers outside lesson time: what a word means, how a grammar point works, how to use the site. OfficeSync already runs a Gemini assistant that answers from its own documents (keyword retrieval) and keeps conversations per employee for admins to review. Adding an LLM sends learner text to a third party, and opens the door to prompt injection.

## Decision
1. **Provider and transport.**
   - Google Gemini `generateContent` over plain `fetch`; no SDK and no new runtime library.
   - The key comes only from `GEMINI_API_KEY` in the server environment. It is sent in the `x-goog-api-key` header, never in a URL, a log, the database or the browser.
   - The model name (default `gemini-flash-latest`) is an admin setting, checked with a regex.
   - Timeout 30 s; one retry on 429/503.
2. **Grounding.**
   - At first use the server builds an in-memory index from the same static packs the site serves: grammar, sentences, lexicon, career lessons. Published admin help articles are added from the database and cached for 60 s.
   - Retrieval uses folded Vietnamese keywords and Chinese substrings (dictionary lookup of 1–4 characters), with the same idea as OfficeSync `rank_articles`. At most 6 excerpts go into the system instruction, numbered.
   - The model cites them as [n]. The server turns the citations into internal source links and removes the markers from the displayed text.
3. **Prompt-injection stance.**
   - The rules are fixed in the server.
   - Questions and excerpts are framed as DATA inside delimiters.
   - Admin "extra instructions" are appended under a heading that says they cannot override the rules.
   - Answers are stored and shown as plain text: Markdown is stripped and there is no HTML rendering.
   - No email, id or account data is sent to the model; only the conversation text and the excerpts.
4. **Accounts and limits.**
   - Signed-in learners only.
   - A daily quota per learner (admin setting, default 20) is enforced in SQL (`api.support_add_assistant_message` → 54000 → 429).
   - The `ask-chapy` route uses the `sync` rate group.
   - Questions are always saved, even when the AI is off or out of quota, so a human can answer.
5. **Data layer (ADR-0006).**
   - `app.support_threads` and `app.support_messages` use RLS for the owner or a platform_admin session.
   - `app.help_articles`: everyone can read published articles; the admin writes.
   - `app.assistant_settings` is a single row with no secrets.
   - Every write goes through `api.*`. Admin actions are written to `app.admin_audit`.
6. **Human support.**
   - The learner can ask for a person (`needs_human`).
   - The admin console (`/admin/`, password + TOTP) has a Messenger-style inbox with filters, unread flags, reply, mark handled and delete, plus a help-article editor and the assistant settings.
   - Learners see admin replies in the same thread; the page refreshes every 45 s and on focus.

## Consequences
- **Gains:** answers grounded in our own data with sources, history per account, human handoff, and an admin view of real learner questions.
- **Costs:**
  - Learner text leaves our servers to Google, so the chat shows a privacy note.
  - It depends on Gemini availability and quota. Without a key, the inbox keeps working.
  - Shell JS +1.8 KB (i18n strings); the chat page is lazy (zone-learn).
- **Follow-ups:**
  - Move zone i18n strings out of the shell chunk (headroom 3.6 KB).
  - Rotate the Gemini key, which was shared in chat on 2026-11-09.
  - Optional: streaming answers, OpenAI/Claude behind the same client interface, unread badge on the chat button.
