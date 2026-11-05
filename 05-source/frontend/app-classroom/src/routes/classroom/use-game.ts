/**
 * @file 05-source/frontend/app-classroom/src/routes/classroom/use-game.ts
 * @purpose Hook React mỏng: nạp game đã chọn (chunk lười), gắn vào vùng game qua mountGame, huỷ khi đổi game/rời trang; không giữ state trong vòng animation
 * @exports GameStatus, Roster, useGame
 * @reuses host/game-host, host/registry, domain (rng, event log), engine-kit (governor, frame loop), shell-context
 * @standards rule 2 (game mệnh lệnh), rule 4, SEC-16 (seed từ crypto; RNG game không dùng cho bảo mật)
 * @change openspec/changes/game-host
 */
import type { GameEvent, StudentPublic, TeamPublic } from "@classplay/contracts";
import { createEventLog, createSeededRng, expandSeed } from "@classplay/domain";
import { createLocalizer, createQualityGovernor, probeTier, readDeviceHints, sharedFrameLoop } from "@classplay/engine-kit";
import { useEffect, useState, type RefObject } from "react";
import { useShell } from "../../app/shell-context";
import { mountGame } from "../../host/game-host";
import { findGame } from "../../host/registry";
import en from "../../i18n/en.json";
import vi from "../../i18n/vi.json";

/** Trạng thái vùng game. */
export type GameStatus = "idle" | "loading" | "running" | "error";

const monotonic = { now: () => performance.now() };
const newId = (): string => crypto.randomUUID();
const seed32 = (): number => crypto.getRandomValues(new Uint32Array(1)).at(0) ?? 1;

/** Học sinh và tổ được đưa vào game (chỉ StudentPublic, SEC-03). */
export interface Roster { readonly students: readonly StudentPublic[]; readonly teams: readonly TeamPublic[] }
type Shell = ReturnType<typeof useShell>["state"];

/** Dựng phụ thuộc cho một lần gắn game (phiên học mới: rng gieo từ crypto, nhật ký sự kiện mới). */
function hostDeps(el: HTMLElement, roster: Roster, state: Shell, extra: { readonly quality: ReturnType<typeof createQualityGovernor>; readonly onEvent: (e: GameEvent) => void }) {
  const { quality, onEvent } = extra;
  return {
    container: el, students: roster.students, teams: roster.teams, rng: createSeededRng(expandSeed(seed32())), clock: monotonic,
    log: createEventLog({ deviceId: newId(), sessionId: newId(), clock: monotonic }),
    i18n: createLocalizer(state.locale, { catalog: { vi, en } }), quality, onEvent,
    theme: { gradeBand: state.gradeBand, intensity: "normal" as const, reducedMotion: state.quiet || matchMedia("(prefers-reduced-motion: reduce)").matches },
  };
}

/** Gắn game `gameId` (null = màn chờ) vào `container`. */
export function useGame(container: RefObject<HTMLElement | null>, gameId: string | null, roster: Roster): GameStatus {
  const { state } = useShell();
  const [status, setStatus] = useState<GameStatus>("idle");
  useEffect(() => {
    const el = container.current;
    const entry = gameId ? findGame(gameId) : undefined;
    if (!el || !entry) { setStatus("idle"); return undefined; }
    let destroy: (() => void) | null = null;
    let live = true;
    setStatus("loading");
    const quality = createQualityGovernor(probeTier(readDeviceHints()));
    const stopSampling = sharedFrameLoop().add((dt, now) => { quality.sample(dt, now); });
    const onEvent = (e: GameEvent): void => { if (e.type === "game.error" && !e.recoverable) setStatus("error"); };
    void entry.load().then((plugin) => mountGame(plugin, hostDeps(el, roster, state, { quality, onEvent }))).then((r) => {
      if (!live) { if (r.ok) r.value.destroy(); return; }
      if (r.ok) { destroy = () => { r.value.destroy(); }; setStatus("running"); } else setStatus("error");
    }, () => { if (live) setStatus("error"); }); // chunk không tải được (mất mạng lần đầu) → màn lỗi thân thiện
    return () => { live = false; stopSampling(); destroy?.(); };
  }, [container, gameId, roster, state.locale, state.gradeBand, state.quiet]);
  return status;
}
