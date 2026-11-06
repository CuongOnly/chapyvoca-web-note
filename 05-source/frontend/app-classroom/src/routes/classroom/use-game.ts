/**
 * @file 05-source/frontend/app-classroom/src/routes/classroom/use-game.ts
 * @purpose Hook React mỏng: nạp game đã chọn (chunk lười), gắn vào vùng game qua mountGame, huỷ khi đổi game/rời trang; đổi ngôn ngữ/theme/quiet KHÔNG gắn lại game (đọc trực tiếp qua getter)
 * @exports GameStatus, GameSession, Roster, useGame
 * @reuses host/game-host, host/registry, domain (rng, event log), engine-kit (governor, frame loop), shell-context
 * @standards rule 2 (game mệnh lệnh), rule 4, UX-01 (không mất phiên khi đổi cài đặt), SEC-16 (seed từ crypto; RNG game không dùng cho bảo mật)
 * @change openspec/changes/turn-flow
 */
import type { DrawResult, GameContext, GameEvent, GameManifest, Localizer, StudentPublic, TeamPublic } from "@classplay/contracts";
import { createEventLog, createSeededRng, expandSeed, type EventLog } from "@classplay/domain";
import { createLocalizer, createQualityGovernor, createSynthAudio, mergeDictionaries, probeTier, readDeviceHints, sharedFrameLoop } from "@classplay/engine-kit";
import { useEffect, useRef, useState, type RefObject } from "react";
import { useShell } from "../../app/shell-context";
import { mountGame } from "../../host/game-host";
import { createLessonRun, type LessonRun } from "../../features/lesson-run";
import { findGame, type GameMessages, type LoadedGame } from "../../host/registry";
import en from "../../i18n/en.json";
import vi from "../../i18n/vi.json";

/** Trạng thái vùng game. */
export type GameStatus = "idle" | "loading" | "running" | "error";

/** Học sinh và tổ được đưa vào game (chỉ StudentPublic, SEC-03). Người gọi phải memo object này. */
export interface Roster { readonly students: readonly StudentPublic[]; readonly teams: readonly TeamPublic[]; readonly classId?: string }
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

/** Thời gian màn công bố theo độ hồi hộp của game; 0 khi giảm chuyển động/yên tĩnh (đọc lúc mở lượt). */
const REVEAL_MS = new Map<GameManifest["suspense"], number>([["full", 6000], ["light", 2500], ["none", 0]]);

/** Lưu bền mỗi sự kiện vào IndexedDB và nạp ngân hàng câu hỏi cho phiên (kho nạp lười; lỗi lưu không làm dừng tiết học). */
function persist(log: EventLog, lesson: LessonRun, classId: string | undefined): () => void {
  const repos = import("../../app/repos").then((m) => m.appRepos());
  let recorded = classId === undefined; // ghi "tiết này thuộc lớp nào" một lần, ở sự kiện đầu tiên (sync-v1)
  void repos.then((r) => r.questions.list()).then((qs) => { lesson.setQuestions(qs); }, () => undefined);
  return log.subscribe((e) => {
    if (!recorded && classId !== undefined) { recorded = true; void repos.then((r) => r.sync.recordLesson({ sessionId: e.sessionId, classId, startedAt: e.hlc.wallMs })).catch(() => undefined); }
    void repos.then((r) => r.events.append([e])).catch(() => undefined);
  });
}

/** Một phiên chơi: phụ thuộc host + lượt học + lưu bền; trả về hàm dừng. */
function startSession(g: LoadedGame, el: HTMLElement, ctx: { readonly roster: Roster; readonly shell: ShellRef; readonly quality: ReturnType<typeof createQualityGovernor>; readonly onEvent: (e: GameEvent) => void }) {
  const { roster, shell, quality, onEvent } = ctx;
  const base = hostDeps(el, roster, shell, { quality, onEvent, messages: g.messages });
  const reduced = (): boolean => base.theme.reducedMotion;
  const lesson = createLessonRun({ log: base.log, students: roster.students, teams: roster.teams, revealMs: () => (reduced() ? 0 : REVEAL_MS.get(g.plugin.manifest.suspense) ?? 0) });
  const stopPersist = persist(base.log, lesson, roster.classId);
  const audio = createSynthAudio({ silent: () => shell.current.quiet }); // một AudioContext cho cả phiên; yên tĩnh = im lặng
  const stopCheer = base.log.subscribe((e) => { if (e.type === "points.awarded") audio.play(e.payload.verdict === "correct" ? "correct" : "ui-tap"); });
  const stop = (): void => { stopCheer(); stopPersist(); lesson.dispose(); audio.dispose(); };
  return { deps: { ...base, audio, onDraw: (r: DrawResult) => { lesson.onDraw(r); } }, lesson, stop };
}

/** Trạng thái vùng game + lượt học của phiên đang chạy. */
export interface GameSession { readonly status: GameStatus; readonly lesson: LessonRun | null }

/** Gắn game `gameId` (null = màn chờ) vào `container`. */
export function useGame(container: RefObject<HTMLElement | null>, gameId: string | null, roster: Roster): GameSession {
  const { state } = useShell();
  const shell = useRef(state);
  shell.current = state;
  const [status, setStatus] = useState<GameStatus>("idle");
  const [lesson, setLesson] = useState<LessonRun | null>(null);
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
    const aborted = (): boolean => ctrl.signal.aborted; // đọc lại sau mỗi await (TS không biết signal đổi)
    void entry.load().then(async (g) => {
      if (aborted()) return;
      const session = startSession(g, el, { roster, shell, quality, onEvent });
      const r = await mountGame(g.plugin, session.deps, { signal: ctrl.signal });
      if (!r.ok || aborted()) { if (r.ok) r.value.destroy(); session.stop(); if (!r.ok && r.error !== "aborted") setStatus("error"); return; }
      destroy = () => { r.value.destroy(); session.stop(); };
      setLesson(session.lesson);
      setStatus("running");
    }, () => { if (!ctrl.signal.aborted) setStatus("error"); }); // chunk không tải được (mất mạng lần đầu) → màn lỗi thân thiện
    return () => { ctrl.abort(); stopSampling(); destroy?.(); setLesson(null); };
  }, [container, gameId, roster]);
  return { status, lesson };
}
