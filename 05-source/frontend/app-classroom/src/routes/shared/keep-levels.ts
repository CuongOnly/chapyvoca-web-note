/**
 * @file 05-source/frontend/app-classroom/src/routes/shared/keep-levels.ts
 * @purpose Giữ cấp đã học xong (add-kept-levels): đang có gói còn hạn + một cấp HSK 3+ đạt 100% mà chưa được giữ → đẩy tiến độ lên tài khoản (syncProgressNow) rồi báo máy chủ (POST /api/learner/kept-levels); máy chủ tự kiểm lại; giữ được → hỏi lại quyền (tải bản đầy đủ). Lần đầu chưa đủ → đẩy một lượt MỚI rồi thử lại ngay; mỗi cấp thử lại sau ≥ 2 phút, tối đa 5 lần mỗi phiên; các cấp làm lần lượt (không gửi dồn)
 * @exports useKeepFinishedLevels, levelsToKeep
 * @reuses shared/{level-gate,pack-unlock}, app/progress-sync (syncProgressNow), app/api-zone (keepLevel, nạp lười), @classplay/domain (LOCKED_LEVELS = cấp trả phí, cũng là cấp giữ được)
 * @standards SEC-04 (máy chủ quyết định), ALG (thử lại có giãn cách, không vòng lặp), ADR-0019
 * @change openspec/changes/add-kept-levels
 */
import { LOCKED_LEVELS } from "@classplay/domain";
import { useEffect } from "react";
import { syncProgressNow } from "../../app/progress-sync";
import { useLevelGate } from "./level-gate";
import { refreshUnlock, useHasPaidPlan, useKeptLevels } from "./pack-unlock";

const FULL = 100;
const KEEP = ["3", "4", "5", "6", "7-9"] as const; // khớp KEEPABLE_LEVELS của hợp đồng keep-level
const RETRY_MS = 2 * 60 * 1000;
const MAX_TRIES = 5;
const triedAt = new Map<string, number>();
const tries = new Map<string, number>();
let busy = false;
const api = () => import("../../app/api-zone");

/** Cấp nên báo giữ (thuần, để test): cấp trả phí đạt 100%, chưa giữ, chưa thử trong RETRY_MS, chưa quá MAX_TRIES lần. */
export function levelsToKeep(percent: (level: string) => number, kept: readonly string[], at: { readonly now: number; readonly tried: ReadonlyMap<string, number>; readonly count?: ReadonlyMap<string, number> }): string[] {
  return LOCKED_LEVELS.filter((l) => !kept.includes(l) && percent(l) >= FULL && at.now - (at.tried.get(l) ?? -Infinity) >= RETRY_MS && (at.count?.get(l) ?? 0) < MAX_TRIES);
}

/** Gửi một lượt đẩy tiến độ rồi hỏi máy chủ giữ cấp (true = đã giữ). */
async function askKeep(level: (typeof KEEP)[number]): Promise<boolean> {
  await syncProgressNow().catch(() => undefined); // máy chủ đếm trên tiến độ đã lưu
  const r = await api().then((m) => m.keepLevel({ body: { level } })).catch(() => null);
  return r?.ok === true && r.value.kept;
}

/** Báo giữ một cấp; lần đầu chưa đủ (lượt đẩy đang chạy có thể thiếu câu cuối) → đẩy lượt mới, hỏi lại một lần; được → hỏi lại quyền. */
async function keepOne(level: (typeof KEEP)[number]): Promise<void> {
  if ((await askKeep(level)) || (await askKeep(level))) await refreshUnlock();
}

/** Làm lần lượt từng cấp (không gửi dồn nhiều yêu cầu một lúc). */
async function keepAll(levels: readonly (typeof KEEP)[number][]): Promise<void> {
  if (busy) return;
  busy = true;
  try { for (const l of levels) await keepOne(l); } finally { busy = false; }
}

/** Gắn ở các góc học: tự giữ cấp vừa học xong khi đang có gói. */
export function useKeepFinishedLevels(): void {
  const gate = useLevelGate();
  const paid = useHasPaidPlan();
  const kept = useKeptLevels();
  useEffect(() => {
    if (!paid || !gate.ready) return;
    if (busy) return;
    const now = Date.now();
    const todo = levelsToKeep(gate.percent, kept, { now, tried: triedAt, count: tries }).flatMap((l) => KEEP.filter((k) => k === l));
    for (const l of todo) { triedAt.set(l, now); tries.set(l, (tries.get(l) ?? 0) + 1); }
    if (todo.length > 0) void keepAll(todo);
  }, [paid, gate, kept]);
}
