# Hostile fixture: i18n
`pkg-ok` passes; `pkg-bad` has a missing key, a dropped `{n}` param, an empty English value, an extra key and a plural
with `.other` only in English; `pkg-noen` has no `en.json`. Used by `06-testing/60-repo-gates/i18n-check.test.ts`.
