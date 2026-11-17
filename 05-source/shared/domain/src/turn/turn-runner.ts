/**
 * @file 05-source/shared/domain/src/turn/turn-runner.ts
 * @purpose Bọc actor XState của máy lượt thành API nhỏ (send/phase/turn/subscribe/stop) để app không phụ thuộc trực tiếp vào xstate
 * @exports TurnPhase, TurnRunner, TurnRunnerOptions, createTurnRunner
 * @reuses turn/turn-machine, turn/turn-policy, xstate (createActor)
 * @standards CC-04 (một nơi biết XState), UX-02 (hết giờ trong máy), rule 6
 * @change openspec/changes/turn-flow
 */
import { createActor } from "xstate";
import { turnMachine, type TurnEvent } from "./turn-machine";
import type { Judgement, Turn } from "./turn-policy";

/** Giai đoạn của lượt. */
export type TurnPhase = "idle" | "revealing" | "judging";

/** Lượt đang chạy. */
export interface TurnRunner {
  send(event: TurnEvent): void;
  phase(): TurnPhase;
  turn(): Turn | null;
  /** Gọi mỗi khi trạng thái đổi; trả hàm gỡ. */
  subscribe(listener: () => void): () => void;
  stop(): void;
}

/** Tuỳ chọn: thời gian chờ (đọc lúc dùng), nơi nhận kết quả chấm, đồng hồ (test dùng SimulatedClock). */
export interface TurnRunnerOptions {
  readonly revealMs: () => number;
  /** Thời gian chấm (số cố định, hoặc hàm đọc lúc vào bước chấm — ví dụ lâu hơn khi có câu hỏi để đọc). */
  readonly judgeMs: number | (() => number);
  readonly onJudged: (j: Judgement) => void;
  readonly clock?: NonNullable<Parameters<typeof createActor>[1]>["clock"];
}

/** Thời gian chấm hiện tại. */
const judgeMsOf = (o: TurnRunnerOptions): number => Math.max(0, typeof o.judgeMs === "function" ? o.judgeMs() : o.judgeMs);

/** Khởi động máy lượt. */
export function createTurnRunner(o: TurnRunnerOptions): TurnRunner {
  const machine = turnMachine.provide({
    actions: { judged: (_, j: Judgement | null) => { if (j) o.onJudged(j); } },
    delays: { reveal: () => Math.max(0, o.revealMs()), judge: () => judgeMsOf(o) },
  });
  const actor = createActor(machine, { input: { revealMs: 0, judgeMs: judgeMsOf(o) }, ...(o.clock ? { clock: o.clock } : {}) });
  actor.start();
  return {
    send: (e) => { actor.send(e); },
    phase: () => actor.getSnapshot().value,
    turn: () => actor.getSnapshot().context.turn,
    subscribe(l) { const s = actor.subscribe(l); return () => { s.unsubscribe(); }; },
    stop: () => { actor.stop(); },
  };
}
