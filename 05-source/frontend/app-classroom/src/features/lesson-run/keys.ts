/**
 * @file 05-source/frontend/app-classroom/src/features/lesson-run/keys.ts
 * @purpose Phím bút trình chiếu: câu hỏi đang chiếm màn → Next thu gọn câu hỏi; đang chấm → Next = chính xác, Back = tham gia; nuốt phím (capture) để game không chạy; còn lại phím đi tiếp tới game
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

/** Space/Enter trên nút của thanh chấm: để nút tự kích hoạt ("Cảm ơn em" đang focus không bị biến thành "chính xác"). */
const buttonActivation = (e: KeyboardEvent): boolean => (e.key === " " || e.key === "Enter") && e.target instanceof Element && e.target.closest(".lr-judge button") !== null; // chỉ nút của thanh chấm; nút "Quay" đang focus thì vẫn là "chính xác"

/** Gắn phím chấm lên `target`; trả hàm gỡ. */
export function bindJudgeKeys(target: Window, run: LessonRun): () => void {
  const onKey = (e: KeyboardEvent): void => {
    const cmd = JUDGE_KEYS.get(e.key);
    if (!cmd || typing(e.target) || buttonActivation(e)) return;
    const snap = run.getSnapshot();
    const collapse = cmd === "CORRECT" && snap.question?.view === "full"; // câu hỏi đang chiếm màn: Tiếp = thu gọn, chưa gọi tên
    if (!collapse && snap.phase !== "judging") return;
    e.preventDefault();
    e.stopImmediatePropagation(); // game (đăng ký ở bubble) không nhận phím này
    if (collapse) run.collapseQuestion(); else run.send({ type: cmd });
  };
  target.addEventListener("keydown", onKey, { capture: true });
  return () => { target.removeEventListener("keydown", onKey, { capture: true }); };
}
