# Design — add-practice-translate

## Files (app-classroom/src/routes/practice/)
- `translate-model.ts` (pure): `TranslateItem`, `diffChars(typed, target)` (LCS over Han chars), `tileSet(text, tokens, level, rng)`, `Run` queue (`startRun`, `answerRun`, `currentOf`) with repeats, `toneOf(pinyin)`, `gradeSpeech(check, strict)`.
- `practice-settings.ts`: Zod schema + defaults, `loadPracticeSettings`, `savePracticeSettings` (preferences key "practiceSettings"), `usePracticeSettings()` (live, applies at once).
- `practice-t.ts` + `i18n/{vi,en}.json`: page-only catalog (lazy chunk), falls back to shell `t`; admin overrides apply.
- `translate-source.ts`: load items — sentences pack by level, or vocab examples (`examplesPart` of tu_vung_mau) → `TranslateItem[]`.
- `translate-page.tsx` (layout, source/level/mode pickers, session), `translate-card.tsx` (prompt, timer bar, repeat label, reveal with pinyin + 🔊), `answer-type.tsx`, `answer-tiles.tsx`, `answer-speak.tsx`, `settings-panel.tsx`, `practice.css`.
- Shell: `router.tsx` (`/luyen-dich` → "translate"), `app.tsx` (lazy page), `site-nav.ts` (NAV_LEARN item), `i18n/{vi,en}.json` (`site.learn.translate` only), `vite.config.ts` (zone-learn chunk includes `routes/practice`).
- storage: `PreferenceKey` += "practiceSettings".

## Reuse
speakZh/canSpeak, listenZh/canListen, `bestOf` (zh-speech, lazy), `segmentZh` + `useLexicon` (phrase tiles), `shuffle` (arcade-logic), `newRng` (review-model), `awardXp`, `zhPacks().sentences/examplesPart`, `LevelChips`, `LoadState`, `SiteLayout`.

## Standards
UX-01 (one action per sentence: check), rule 6 (positive copy, XP only adds), rule 8 (status as text + icon, not colour only; ≤3 flashes/s; reduced motion → timer shown as seconds), rule 7 (keys, vi default), MOB (48 px targets, 320 px), CC (files ≤300, fns ≤40), SEC (text only, no innerHTML).
