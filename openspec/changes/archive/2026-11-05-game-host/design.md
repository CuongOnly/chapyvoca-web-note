## Interfaces (`05-source/frontend/app-classroom/src/host`)

```ts
// registry.ts
export interface GameEntry { readonly id: string; readonly titleKey: string; readonly icon: string; load(): Promise<GamePlugin> }
export const GAMES: readonly GameEntry[];                 // lazy: import() mỗi game một chunk
export function findGame(id: string): GameEntry | undefined;

// context-factory.ts — ONE place that builds GameContext (AGENTS invariant)
export interface HostDeps {
  readonly container: HTMLElement; readonly signal: AbortSignal;
  readonly students: readonly StudentPublic[]; readonly teams: readonly TeamPublic[];
  readonly rng: Rng; readonly clock: Clock; readonly log: EventLog; readonly i18n: Localizer; readonly quality: QualityPort;
  readonly theme: GameContext["theme"]; readonly onEvent: (e: GameEvent) => void;
}
export function createGameContext(deps: HostDeps): GameContext;
//  selection = createSelectionService({ rng, log, present: students }); scores.award → checkAward → log.append | onEvent(game.error)
//  audio = silent port; questions = empty provider; settings = {}

// game-host.ts — rule 4
export interface MountedGame { readonly id: string; destroy(): void }
export function mountGame(plugin: GamePlugin, deps: Omit<HostDeps, "signal">): Promise<Result<MountedGame, "contract_mismatch" | "mount_failed">>;
//  AbortController → ctx.signal; on destroy: abort, instance.destroy(), container.replaceChildren()

// routes/classroom/use-game.ts — React glue (no state in loops)
export function useGame(container: RefObject<HTMLElement | null>, gameId: string | null): { readonly status: "idle" | "loading" | "running" | "error" }
```

## Reuse check
| Need | Existing | Decision |
|---|---|---|
| Selection, award policy, event log | domain (createSelectionService, checkAward, createEventLog) | reuse |
| Scope, quality, seeded rng | engine-kit, domain | reuse |
| Result type | schemas | reuse |

## Rejected approaches
- Building GameContext inside each game or page — invariant says ONE place (context-factory).

## Budgets
- host code ≤ 3 KB gzip; game chunks load on selection only.
