/**
 * @file 05-source/frontend/app-classroom/src/routes/learn/corner-progress.ts
 * @purpose Tiến độ từng góc học cho trang tổng quan: đọc tiến độ SRS một lần mỗi loại (từ vựng / mẫu câu / ngữ pháp), đếm mục đã học + đã thuộc rơi vào dải id của góc (dải id ghi trong manifest — không phải nạp gói)
 * @exports CornerProgress, cornerProgress, useCornerProgress
 * @reuses app/learner, learn/learn-tabs, schemas (ZhManifest, LearnKind), domain (SrsProgress)
 * @standards ALG-10 (đếm một lần, không nạp gói), ADR-0015
 * @change openspec/changes/zh-learning-plus, openspec/changes/fix-unlock-gate
 */
import { isLearned, type SrsProgress } from "@classplay/domain";
import type { LearnKind, ZhManifest } from "@classplay/schemas";
import { useSyncExternalStore } from "react";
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

const KINDS: readonly LearnKind[] = ["vocab", "sentence", "grammar"];
let shared: ProgressByKind | null = null;
let generation = 0;
const subscribers = new Set<() => void>();

/** Đọc lại 3 loại tiến độ MỘT lần cho mọi nơi đang xem (lần đọc mới hơn thắng). */
function loadShared(): void {
  generation += 1;
  const mine = generation;
  void Promise.all(KINDS.map((k) => learner().progressOf(k))).then((maps) => {
    if (mine !== generation || subscribers.size === 0) return;
    shared = new Map(KINDS.map((k, i) => [k, maps.at(i) ?? new Map<number, SrsProgress>()]));
    for (const s of subscribers) s();
  }, () => undefined);
}

/** Người xem đầu tiên → đọc + nghe PROGRESS_EVENT; người cuối rời → gỡ nghe, bỏ bộ đệm (lần sau đọc mới). */
function subscribe(s: () => void): () => void {
  subscribers.add(s);
  if (subscribers.size === 1) { addEventListener(PROGRESS_EVENT, loadShared); loadShared(); }
  return () => {
    subscribers.delete(s);
    if (subscribers.size > 0) return;
    removeEventListener(PROGRESS_EVENT, loadShared);
    shared = null;
    generation += 1;
  };
}

/** Tiến độ của mọi loại, dùng chung cả trang (một lần đọc IndexedDB mỗi sự kiện dù nhiều nơi gọi; null = đang đọc). */
export function useCornerProgress(): ProgressByKind | null {
  return useSyncExternalStore(subscribe, () => shared, () => null);
}
