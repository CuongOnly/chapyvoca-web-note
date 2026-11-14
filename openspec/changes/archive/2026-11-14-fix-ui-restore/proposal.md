## Why
Owner (2026-11-14): the redesign Gemini made is not prettier, and some images disappeared.

## What Changes
- **Root cause:** the redesign rewrote whole CSS files and dropped rules that were still in use: home 89 blocks (all `--art-*` illustration colours, so the learning map and game thumbnails turned black), learn 134 (gloss tooltip, HSK 3.0 note, word dialog, grammar, select-to-gloss), arcade 5 (game picker), classroom 29 (attendance, volunteers, sync).
- **Fix:** restored every dropped rule block from the last stable commit (a script appends whole blocks, including their @media/@container wrappers). The study board and game grid rules were replaced by the stable ones. Game-internal rules Gemini added to arcade.css clashed with features/zh-arcade/arcade-games.css (answer buttons squeezed to 34 px on phones), so they were removed. The study board no longer uses SpotlightCard.
- **Kept from Gemini:** Google avatar (sanitised to *.googleusercontent.com, falls back to Chapy), linked-Google badge, switch account, quick prompt chips, the pill header nav, the account page redesign, `pnpm auth:check`.
- **Security:** account linking no longer uses trustedProviders, so Google must confirm the email (the earlier review found trusted linking enabled account takeover).
- Fixed the learn-corner seal slugs; the e2e test mocks the Google avatar image.
