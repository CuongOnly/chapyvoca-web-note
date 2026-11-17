# Design

## Context

See proposal.md for motivation. The learning map and footer meadow currently render the generic `/brand/chapy-256.webp`. The existing pose SVGs use inherited CSS custom properties; add palette fallbacks through their generator so standalone `<img>` elements keep Chapy's tan coat while inline mascot SVGs continue inheriting configured palettes.

## Goals / Non-Goals

**Goals:** Use distinct local Chapy poses for the learning-map and footer-meadow illustrations, preserve their colors when loaded as external SVG images, and show a decorative sleep cue only while the roaming mascot sleeps.

**Non-Goals:** Change arena thumbnails, add network-loaded art, add new mascot pose files, or change movement/action logic.

## Interfaces

```ts
LearningMap({ xp }: { readonly xp?: number }): ReactNode
SiteFooter(): ReactNode
mountChapy(scope: Scope, deps: ChapyDeps): void
```

## Reuse check

- Learning-map illustration → `05-source/frontend/app-classroom/src/routes/home/learning-map.tsx` and local `/mascot/chapy/pose-study.svg`.
- Footer-meadow illustration → `05-source/frontend/app-classroom/src/routes/site/site-footer.tsx` and local `/mascot/chapy/pose-eat.svg`.
- Standalone palette fallback → `00-bootstrap/30-tools/ui/build-chapy-art.mjs`; generate the fallback from the existing mascot studio root variables so inline SVGs still inherit admin palette overrides.
- Sleep action state and styling → `05-source/frontend/app-classroom/src/features/delight/chapy.ts` and `chapy-poses.css`; keep action selection and timing unchanged.
- Existing reduced-motion handling and styling → `05-source/frontend/app-classroom/src/features/delight/delight.css`.

## Rejected approaches

- Editing the generated pose stylesheet or changing the live mascot pose artwork would alter the mascot the owner already approved.
- New map/footer pose SVGs duplicate the existing action assets and increase offline asset cost.
- Baking fixed color values into each SVG element would prevent the roaming mascot from inheriting its configured palette.
- Relevant lesson (2026-11-04, reduced motion): “Read `prefersReducedMotion()` once at boot … subscribe to `matchMedia(...).addEventListener("change")` AND gate CSS animations with `@media (prefers-reduced-motion: no-preference)`.” Keep the sleep lettering static whenever reduced motion is requested.

## Budgets

- **JS:** no new dependency or animation loop; keep the existing home and delight chunks within their current limits.
- **Frame time:** use CSS `transform`/`opacity` only for the small sleep lettering; honor existing reduced-motion and quiet-mode gates.
- **Assets/offline:** reference existing same-origin pose SVGs with lightweight variable fallbacks; add no runtime network requests.
- **Accessibility:** game artwork stays decorative beside the game's visible name; mark the sleep lettering decorative and retain the mascot's existing accessible label.
