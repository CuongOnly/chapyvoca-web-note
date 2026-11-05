/**
 * @file 05-source/shared/domain/src/turn/turn-machine.ts
 * @purpose XState v5: idle → revealing → judging → idle; mọi chờ đợi có hết giờ (UX-02), lượt mới chốt lượt cũ là "tham gia", chấm qua action `judged` do host cung cấp
 * @exports TurnInput, TurnEvent, turnMachine
 * @reuses turn/turn-policy, xstate
 * @standards rule 1 (lượt bắt đầu SAU khi đã quyết định), rule 6, UX-01..03, CC-04 (thuần: timer qua clock của actor, không Date.now)
 * @change openspec/changes/turn-flow
 */
import type { StudentId, TeamId } from "@classplay/contracts";
import { assign, setup } from "xstate";
import { judgementOf, type Judgement, type Turn, type TurnChoice } from "./turn-policy";

/** Thời gian chờ (ms). */
export interface TurnInput { readonly revealMs: number; readonly judgeMs: number }

/** Sự kiện vào máy. */
export type TurnEvent =
  | { readonly type: "DRAWN"; readonly drawId: string; readonly studentId: StudentId; readonly teamId?: TeamId }
  | { readonly type: "REVEALED" }
  | { readonly type: "CORRECT" }
  | { readonly type: "PARTICIPATED" }
  | { readonly type: "SKIP" };

interface TurnContext extends TurnInput { readonly turn: Turn | null }

/** Lượt từ sự kiện DRAWN. */
const turnOf = (e: TurnEvent): Turn | null => {
  if (e.type !== "DRAWN") return null;
  return e.teamId === undefined ? { drawId: e.drawId, studentId: e.studentId } : { drawId: e.drawId, studentId: e.studentId, teamId: e.teamId };
};

/** Tham số cho action `judged` theo lựa chọn (null khi không có lượt). */
const judge = (choice: TurnChoice) => ({ context }: { readonly context: TurnContext }): Judgement | null => (context.turn ? judgementOf(context.turn, choice) : null);

/** Máy trạng thái một lượt gọi tên. Host thay action `judged` bằng `turnMachine.provide(...)`. */
export const turnMachine = setup({
  types: { context: {} as TurnContext, events: {} as TurnEvent, input: {} as TurnInput }, // eslint-disable-line @typescript-eslint/consistent-type-assertions -- khai báo kiểu của XState
  actions: {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- chỗ giữ có kiểu tham số; host thay bằng provide()
    judged: (_args: unknown, _params: Judgement | null) => undefined,
    begin: assign({ turn: ({ event }) => turnOf(event) }),
    clear: assign({ turn: () => null }),
  },
  delays: { reveal: ({ context }) => context.revealMs, judge: ({ context }) => context.judgeMs },
}).createMachine({
  id: "turn",
  context: ({ input }) => ({ ...input, turn: null }),
  initial: "idle",
  states: {
    idle: { on: { DRAWN: { target: "revealing", actions: "begin" } } },
    revealing: {
      after: { reveal: "judging" },
      on: { REVEALED: "judging", SKIP: { target: "idle", actions: "clear" }, DRAWN: { target: "revealing", reenter: true, actions: "begin" } },
    },
    judging: {
      after: { judge: { target: "idle", actions: [{ type: "judged", params: judge("timeout") }, "clear"] } },
      on: {
        CORRECT: { target: "idle", actions: [{ type: "judged", params: judge("correct") }, "clear"] },
        PARTICIPATED: { target: "idle", actions: [{ type: "judged", params: judge("participated") }, "clear"] },
        SKIP: { target: "idle", actions: "clear" },
        DRAWN: { target: "revealing", actions: [{ type: "judged", params: judge("participated") }, "begin"] },
      },
    },
  },
});
