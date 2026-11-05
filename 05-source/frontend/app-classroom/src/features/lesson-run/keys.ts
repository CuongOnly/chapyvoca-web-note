/**
 * @file 05-source/frontend/app-classroom/src/features/lesson-run/keys.ts
 * @purpose Phím bút trình chiếu khi đang chấm: Next (PageDown/→/Space/Enter) = chính xác, Back (PageUp/←) = tham gia; nuốt phím (capture) để game không quay tiếp; ngoài lúc chấm phím đi tiếp tới game
 * @exports JUDGE_KEYS, bindJudgeKeys
 * @reuses ./model (LessonRun)
 * @standards UX-03 (bút trình chiếu), UX-01 (một thao tác/lượt), rule 4 (trả hàm gỡ)
 * @change openspec/changes/turn-flow
 */
import type { LessonRun } from "./model";

/** Phím → lệnh chấm. */
export const JUDGE_KEYS: ReadonlyMap<string, "CORRECT" | "PARTICIPATED"> = new Map([
  ["PageDown", "CORRECT"], ["ArrowRight", "CORRECT"], [" ", "CORRECT"], ["Enter", "CORRECT"],
  ["PageUp", "PARTICIPATED"], ["ArrowLeft", "PARTICIPATED"],
]);

/** Phím gõ trong ô nhập không tính. */
const typing = (t: EventTarget | null): boolean => t instanceof Element && t.closest("input, textarea, select, [contenteditable]") !== null;

/** Gắn phím chấm lên `target`; trả hàm gỡ. */
export function bindJudgeKeys(target: Window, run: LessonRun): () => void {
  const onKey = (e: KeyboardEvent): void => {
    const cmd = JUDGE_KEYS.get(e.key);
    if (!cmd || typing(e.target) || run.getSnapshot().phase !== "judging") return;
    e.preventDefault();
    e.stopImmediatePropagation(); // game (đăng ký ở bubble) không nhận phím này
    run.send({ type: cmd });
  };
  target.addEventListener("keydown", onKey, { capture: true });
  return () => { target.removeEventListener("keydown", onKey, { capture: true }); };
}
