/**
 * @file 05-source/frontend/app-classroom/src/routes/classroom/use-game.ts
 * @purpose Hook React mỏng: nạp game đã chọn (chunk lười), gắn vào vùng game qua mountGame, huỷ khi đổi game/rời trang; đổi ngôn ngữ/theme/quiet KHÔNG gắn lại game (đọc trực tiếp qua getter)
 * @exports GameStatus, Roster, useGame
 * @reuses host/game-host, host/registry, domain (rng, event log), engine-kit (governor, frame loop), shell-context
 * @standards rule 2 (game mệnh lệnh), rule 4, UX-01 (không mất phiên khi đổi cài đặt), SEC-16 (seed từ crypto; RNG game không dùng cho bảo mật)
 * @change openspec/changes/game-host
 */
import type { GameContext, GameEvent, Localizer, StudentPublic, TeamPublic } from "@classplay/contracts";
import { createEventLog, createSeededRng, expandSeed } from "@classplay/domain";
import { createLocalizer, createQualityGovernor, mergeDictionaries, probeTier, readDeviceHints, sharedFrameLoop } from "@classplay/engine-kit";
import { useEffect, useRef, useState, type RefObject } from "react";
import { useShell } from "../../app/shell-context";
import { mountGame } from "../../host/game-host";
import { findGame, type GameMessages } from "../../host/registry";
import en from "../../i18n/en.json";
import vi from "../../i18n/vi.json";

/** Trạng thái vùng game. */
export type GameStatus = "idle" | "loading" | "running" | "error";

/** Học sinh và tổ được đưa vào game (chỉ StudentPublic, SEC-03). Người gọi phải memo object này. */
export interface Roster { readonly students: readonly StudentPublic[]; readonly teams: readonly TeamPublic[] }
type Shell = ReturnType<typeof useShell>["state"];
type ShellRef = { readonly current: Shell };

const monotonic = { now: () => performance.now() };
/** Đồng hồ tường (ms nguyên) cho HLC của nhật ký sự kiện — performance.now() là số lẻ, schema sự kiện từ chối. */
const wall = { now: () => Date.now() };
const newId = (): string => crypto.randomUUID();
const seed32 = (): number => crypto.getRandomValues(new Uint32Array(1)).at(0) ?? 1;
const osReduced = (): boolean => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Chỉ nhận khoá "game.*" từ từ điển của game (SEC-24: dữ liệu ở biên). */
const gameOnly = (d: Readonly<Record<string, string>>): Record<string, string> => Object.fromEntries(Object.entries(d).filter(([k]) => k.startsWith("game.")));

/** Localizer luôn theo ngôn ngữ hiện tại của shell (không cần gắn lại game); từ điển game chỉ thêm khoá game.*. */
function liveLocalizer(shell: ShellRef, game: GameMessages): Localizer {
  const catalog = { vi: mergeDictionaries(gameOnly(game.vi), vi), en: mergeDictionaries(gameOnly(game.en), en) }; // app ghi sau cùng: game không đè được chữ của shell
  const localizers = { vi: createLocalizer("vi", { catalog }), en: createLocalizer("en", { catalog }) };
  return {
    get locale() { return shell.current.locale; },
    t: (key, params) => localizers[shell.current.locale].t(key, params),
  };
}

/** Theme sống: game đọc mỗi lần dùng, nên bật quiet giữa tiết có hiệu lực ngay. */
function liveTheme(shell: ShellRef): GameContext["theme"] {
  return {
    get gradeBand() { return shell.current.gradeBand; },
    intensity: "normal",
    get reducedMotion() { return shell.current.quiet || osReduced(); },
  };
}

/** Dựng phụ thuộc cho một lần gắn game (phiên học mới: rng gieo từ crypto, nhật ký sự kiện mới). */
function hostDeps(el: HTMLElement, roster: Roster, shell: ShellRef, extra: { readonly quality: ReturnType<typeof createQualityGovernor>; readonly onEvent: (e: GameEvent) => void; readonly messages: GameMessages }) {
  return {
    container: el, students: roster.students, teams: roster.teams, rng: createSeededRng(expandSeed(seed32())), clock: monotonic,
    log: createEventLog({ deviceId: newId(), sessionId: newId(), clock: wall }),
    i18n: liveLocalizer(shell, extra.messages), theme: liveTheme(shell), quality: extra.quality, onEvent: extra.onEvent,
  };
}

/** Gắn game `gameId` (null = màn chờ) vào `container`. */
export function useGame(container: RefObject<HTMLElement | null>, gameId: string | null, roster: Roster): GameStatus {
  const { state } = useShell();
  const shell = useRef(state);
  shell.current = state;
  const [status, setStatus] = useState<GameStatus>("idle");
  useEffect(() => {
    const el = container.current;
    const entry = gameId ? findGame(gameId) : undefined;
    if (!el || !entry) { setStatus("idle"); return undefined; }
    const ctrl = new AbortController();
    let destroy: (() => void) | null = null;
    setStatus("loading");
    const quality = createQualityGovernor(probeTier(readDeviceHints()));
    const stopSampling = sharedFrameLoop().add((dt, now) => { quality.sample(dt, now); });
    const onEvent = (e: GameEvent): void => { if (e.type === "game.error" && !e.recoverable) setStatus("error"); };
    void entry.load().then((g) => ctrl.signal.aborted ? null : mountGame(g.plugin, hostDeps(el, roster, shell, { quality, onEvent, messages: g.messages }), { signal: ctrl.signal })).then((r) => {
      if (!r || !r.ok && r.error === "aborted") return;
      const game = r.ok ? r.value : null;
      if (ctrl.signal.aborted) { game?.destroy(); return; }
      if (game) { destroy = () => { game.destroy(); }; setStatus("running"); } else setStatus("error");
    }, () => { if (!ctrl.signal.aborted) setStatus("error"); }); // chunk không tải được (mất mạng lần đầu) → màn lỗi thân thiện
    return () => { ctrl.abort(); stopSampling(); destroy?.(); };
  }, [container, gameId, roster]);
  return status;
}
