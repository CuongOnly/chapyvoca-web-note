# Design: configure-level-progression-gate

## Interfaces & Data Flow
1. **Settings (`05-source/shared/schemas/src/settings/registry.ts`)**
   - `learning.progressGateEnabled`: `z.boolean()`, default `true`
   - `learning.unlockPercent`: `z.number().int().min(0).max(100)`, default `70` (existing)
   - `learning.requireLevelOnSignup`: `z.boolean()`, default `true`
   - Standards: `TS-03`, `SEC-24`, `ADR-0013`

2. **Domain Progression Rules (`05-source/shared/domain/src/zh/access-rules.ts`)**
   - `openUpToIndex(startLevel?: string | null): number`
     - Baseline `DEFAULT_OPEN_INDEX = 2` (HSK 3).
     - If `startLevel` is in `PROGRESS_LEVELS` at `idx`, returns `Math.min(PROGRESS_LEVELS.length - 1, Math.max(DEFAULT_OPEN_INDEX, idx + 1))`.
     - Thus `startLevel = "3"` → HSK 1–4 open, HSK 5 requires `unlockPercent`% of HSK 4.
   - `previousLevelOf(level: string, startLevel?: string | null): string | null`
   - `isLevelReachable(level: string, percentDone: (level: string) => number, percent: number, startLevel?: string | null, enabled?: boolean): boolean`
   - Standards: `CC-01`, `ALG` (thuần, không I/O)

3. **Classroom Gating & Onboarding (`05-source/frontend/app-classroom/src/`)**
   - `routes/shared/level-gate.ts`: reads `learning.progressGateEnabled`, `learning.unlockPercent`, and learner's `hskLevel` (`useAccount()` → `profile?.hskLevel`, fallback `usePreferredLevel()`).
   - `routes/shared/lock-banner.tsx` & `locked-help.tsx`: return `null` when `!gate.reachable(level)` so paywall is hidden while locked by progression gate.
   - `routes/learn/learn-bits.tsx`: when user clicks an unreachable level (`asked !== null`), show `<ProgressLock>` only and hide `<LockBanner>`.
   - `app/learn-gate.tsx`: when `a.kind === "learner" && !a.profile && settings["learning.requireLevelOnSignup"] !== false`, redirect to `/ca-nhan` via `navigate("/ca-nhan")` (minimal ~40B footprint in shell JS).
   - `routes/account/profile-form.tsx`: when `initial === null && requireLevelOnSignup`, start with unselected `hskLevel` (`null`), require explicit selection before submit, and show inline `role="alert"` error if omitted.
   - Standards: `SEC-04`, `UX-01`, `MOB-04`, `WCAG`, `PERFORMANCE §8`

## Reuse Check
- Reuses `SETTINGS` registry + auto-rendered admin settings page (no new admin page or API needed).
- Reuses `learnerProfileSchema` (`hskLevel`) and `useAccount` / `useSiteSettings`.
- Reuses `ProgressLock` and `LockBanner` in `zone-learn` chunk.
