## Files
- database: 20-tables/{support-threads,support-messages,help-articles,assistant-settings}.sql, 30-security/support-policies.sql, 40-functions/app/assistant-used-today.sql, 40-functions/api/{support-add-user-message,support-add-assistant-message,support-request-human,support-mark-read,admin-support-reply,admin-support-set-status,admin-support-delete,admin-support-mark-read,admin-set-help-article,admin-delete-help-article,admin-set-assistant-settings}.sql, 50-views/report/{support-threads,support-messages,help-articles,assistant-settings}.sql, 60-grants/grants.sql, 90-tests/api/support.test.sql, apply-order.json
- schemas: zh/support.schema.ts + 14 contracts (learner 4, admin 10); api-client 14 endpoints
- server: core/assistant/{gemini-client,knowledge,knowledge-cache,retrieve,prompt,support-rows}.ts, core/config/{secrets,load-config}.ts, core/app/app-deps.ts, core/http/error-map.ts, main.ts, 14 modules, test/learner/chapy.int.test.ts
- app-classroom: routes/support/{support-page,support-chat}.tsx + support.css, site-layout (chat button) + site.css, router/app, site-nav (sitemap), i18n, vite (zone-learn)
- app-admin: support/{inbox-page,help-page,assistant-page}.tsx, app.tsx tabs, admin.css, i18n
- docs: ADR-0018; 06-testing/20-e2e/support.e2e.devices.test.ts

## Phase log
- [x] plan · 2026-11-09 · owner supplied a Gemini key → approved; OfficeSync chatbot studied (Gemini over httpx, keyword retrieval, per-employee history, admin review)
- [x] design · 2026-11-09 · ADR-0018; key only in env + header; retrieval over our packs + help articles; quota in SQL; inbox in /admin/
- [x] test · 2026-11-09 · SQL 15 checks (quota, isolation, handoff, audit), server 6 (fake Gemini: grounding, key in header not URL, no email to AI, quota, off, handoff, help articles), e2e 3
- [x] build · 2026-11-09 · fixed chat remount losing the AI-off notice
- [x] verify · 2026-11-09 · pnpm check 458, test:db 114, server 92, devices 103, js-budget shell 246.4/250 · zone 22.4/120, screenshots learner 1280/390 + admin inbox
- [x] review · 2026-11-09 · security PASS + perf (no BLOCK, 1 HIGH) → fixed: atomic quota reservation BEFORE the Gemini call (app.assistant_usage, release on AI failure), rate group "ai" 12/min, 200 questions/day cap, reply/status audited + missing thread → 404, source href rejects //, inbox unread = one count query, last_message_at index, knowledge prebuilt after listen
- [ ] follow-up · move zone i18n strings out of the shell chunk (shell 246.4/250); poll with ?after cursor + memo bubbles; per-user (not per-IP) AI rate key; rotate the Gemini key shared in chat
- [x] ship · 2026-11-09 · merged
