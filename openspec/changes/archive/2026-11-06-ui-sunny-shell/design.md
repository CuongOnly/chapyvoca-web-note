## Interfaces
- `SiteLayout({children, testId, xp?, stars?})` wraps every public page.
- `SiteLink({href, className, label?, testId?})` sets `aria-current` and does SPA navigation on a plain click.
- `useLoad(key, load)` is the async loader shared with the zh packs (`routes/shared/zh-store.ts`). A late result for an old key is dropped.
- `loadBoardRows(packs, tab)` returns `Result<BoardRow[]>`, and `BOARD_TABS` defines the tabs.

## Reuse
- zh packs (`@classplay/content/zh`)
- `Steps` from landing-sections
- `LocaleSwitch`
- brand webp files
- tokens generator

## Files
See tasks.md.
