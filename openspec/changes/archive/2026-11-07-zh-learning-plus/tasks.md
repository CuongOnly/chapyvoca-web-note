## Files
- content/src/zh/{speech-check,speech,pinyin-of,segment,load-pack,zh-model,index}.ts (+ pinyin-pro 3.29.5), schemas zh/{zh-pack,zh-word}.schema.ts + api contracts (admin-set-word, admin-delete-word, get-zh-words), learner.schema (speaking)
- database: 20-tables/zh-words.sql, 30-security/zh-words-policies.sql, 40-functions/api/admin-{set,delete}-word.sql, 50-views/report/zh-words.sql, 90-tests/api/zh-words.test.sql, apply-order.json
- server: modules/admin/admin-{set,delete}-word, modules/public/get-zh-words, test/admin/zh-words.int.test.ts
- api-client endpoints (3), app-admin words page, app-classroom: app/zh-words.ts, routes/shared/{listen,speak-check,glossed}.tsx, routes/learn/{speaking-view,corner-progress,learn-tabs,learn-page,text-views,word-card}, routes/review/{review-cards,review-model,review-page}, storage preferences key zhWords, tools zh-packs-lib (lexicon, id ranges), vite chunk + js-budget + size-limit
- 06-testing e2e zh-learning (speaking + gloss + sentence review)

## Phase log
- [x] plan · 2026-11-07 · owner requests (speak/listen, gloss, admin words, libraries)
- [x] design · 2026-11-07 · ADR-0016 (pinyin-pro, browser recognition; on-device ASR deferred)
- [x] test · 2026-11-07
- [x] build · 2026-11-07
- [x] verify · 2026-11-07 · pnpm check 428, test:db 69, test:devices 86, js-budget 249.3/250
- [x] review · 2026-11-07 · security PASS (+Mediums fixed: public word list cached 60 s & invalidated on admin writes, privacy note in compact boxes, SQL tests for direct writes); perf BLOCK (lexicon Map rebuilt per sentence) → shared Map at idle, memoized segmentation/per-word renders → PASS; Lows fixed
- [ ] follow-up · parse lexicon in the import Worker (or shard by level) — longest task < 50 ms at 6× throttle; reclaim JS budget headroom (249.5/250) by lazy-loading admin words with the lexicon
- [x] ship · 2026-11-07 · merged
