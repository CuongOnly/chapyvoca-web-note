/**
 * @file 05-source/frontend/app-classroom/src/routes/learn/corner-progress.ts
 * @purpose Tiến độ từng góc học cho trang tổng quan: đọc tiến độ SRS một lần mỗi loại (từ vựng / mẫu câu / ngữ pháp), đếm mục đã học + đã thuộc rơi vào dải id của góc (dải id ghi trong manifest — không phải nạp gói)
 * @exports CornerProgress, cornerProgress, useCornerProgress
 * @reuses app/learner, learn/learn-tabs, schemas (ZhManifest, LearnKind), domain (SrsProgress)
 * @standards ALG-10 (đếm một lần, không nạp gói), ADR-0015
 * @change openspec/changes/zh-learning-plus
 */
import { isLearned, type SrsProgress } from "@classplay/domain";
import type { LearnKind, ZhManifest } from "@classplay/schemas";
import { useEffect, useState } from "react";
import { PROGRESS_EVENT } from "../../app/answers";
import { learner } from "../../app/learner";
import { packKindOf, type LearnTab } from "./learn-tabs";

/** Tiến độ một góc. */
export interface CornerProgress { readonly learned: number; readonly memorized: number }

type ProgressByKind = ReadonlyMap<LearnKind, ReadonlyMap<number, SrsProgress>>;

/** Dải id [min, max] của các gói thuộc góc. */
function rangesOf(m: ZhManifest, tab: LearnTab): readonly (readonly [number, number])[] {
  const kind = packKindOf(tab);
  return m.packs.flatMap((p) => (p.kind === kind && (tab.view !== "deck" || p.deck === tab.deck) && p.minId !== undefined && p.maxId !== undefined ? [[p.minId, p.maxId] as const] : []));
}

/** Tổng số mục của một góc (theo manifest). */
export function cornerTotal(m: ZhManifest, tab: LearnTab): number {
  const kind = packKindOf(tab);
  return m.packs.filter((p) => p.kind === kind && (tab.view !== "deck" || p.deck === tab.deck)).reduce((n, p) => n + p.count, 0);
}

/** Đếm (thuần, để test). */
export function cornerProgress(m: ZhManifest, tab: LearnTab, all: ProgressByKind): CornerProgress {
  const kind: LearnKind = tab.view === "deck" ? "vocab" : tab.view === "sentences" ? "sentence" : tab.view === "grammar" ? "grammar" : "reading";
  const ranges = rangesOf(m, tab);
  let learned = 0;
  let memorized = 0;
  for (const [id, p] of all.get(kind) ?? new Map<number, SrsProgress>()) {
    if (!isLearned(p) || !ranges.some(([a, b]) => id >= a && id <= b)) continue; // đã học = đã đúng ít nhất 1 lần ở bất kỳ đâu
    learned += 1;
    if (p.status === "memorized") memorized += 1;
  }
  return { learned, memorized };
}

/** Tiến độ của mọi loại (đọc một lần khi mở trang tổng quan). */
export function useCornerProgress(): ProgressByKind | null {
  const [all, setAll] = useState<ProgressByKind | null>(null);
  useEffect(() => {
    let live = true;
    const kinds: readonly LearnKind[] = ["vocab", "sentence", "grammar"];
    const load = (): void => { void Promise.all(kinds.map((k) => learner().progressOf(k))).then((maps) => { if (live) setAll(new Map(kinds.map((k, i) => [k, maps.at(i) ?? new Map()]))); }, () => undefined); };
    load();
    addEventListener(PROGRESS_EVENT, load); // vừa trả lời ở đâu đó → cập nhật thanh tiến độ
    return () => { live = false; removeEventListener(PROGRESS_EVENT, load); };
  }, []);
  return all;
}
