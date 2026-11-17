/**
 * @file 05-source/frontend/app-classroom/src/app/progress-sync.ts
 * @purpose Đồng bộ "đã học" lên tài khoản (add-progress-sync): mở phiên → kéo tiến độ trên tài khoản về và gộp (progress-merge), rồi gửi các mục trả lời sau mốc đã gửi ("progressSyncedAt") + các mục vừa đổi sao, lô ≤ 500 cũ trước; gom các lần trả lời liền nhau (3 s); khách: không làm gì
 * @exports startProgressSync, syncProgressNow, markStarChanged
 * @reuses @classplay/api-client (nạp lười), @classplay/storage (preferences), app/learner, app/answers (PROGRESS_EVENT), app/progress-merge
 * @standards rule 5 (chỉ khi đã đăng nhập), SEC-01 (không S1), ALG (idempotent: gửi lại không đổi gì), ADR-0017
 * @change openspec/changes/add-progress-sync
 */
import type { SrsProgress } from "@classplay/domain";
import { LEARN_KINDS, PROGRESS_SYNC_BATCH, type LearnKind, type ProgressSyncRow } from "@classplay/schemas";
import { createDexiePreferenceStore } from "@classplay/storage";
import { PROGRESS_EVENT } from "./answers";
import { learner, notifyLearner } from "./learner";
import { mergeRemote, toWire } from "./progress-merge";

const DEBOUNCE_MS = 3000;
const MAX_PAGES = 50;
const api = () => import("@classplay/api-client");
const stars = new Set<string>();
let started = false;
let timer: ReturnType<typeof setTimeout> | null = null;
let running: Promise<void> | null = null;

/** Mốc (ms) của lần trả lời mới nhất đã gửi. */
async function syncedAt(): Promise<number> {
  const n = Number(await createDexiePreferenceStore().get("progressSyncedAt").catch(() => null));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/** Các mục cần gửi: trả lời sau mốc hoặc vừa đổi sao; cũ trước. */
async function collect(since: number): Promise<ProgressSyncRow[]> {
  const out: ProgressSyncRow[] = [];
  for (const kind of LEARN_KINDS) {
    for (const [id, p] of await learner().progressOf(kind)) {
      if ((p.lastAt ?? 0) > since || stars.has(kind + ":" + String(id))) out.push(toWire(kind, id, p));
    }
  }
  return out.sort((a, b) => (a.lastAt ?? 0) - (b.lastAt ?? 0));
}

/** Gửi lần lượt từng lô; dời mốc sau mỗi lô server nhận (lô bị cắt giữa chừng: lùi 1 ms để không bỏ dòng cùng mốc). */
async function push(): Promise<void> {
  const rows = await collect(await syncedAt());
  for (let i = 0; i < rows.length; i += PROGRESS_SYNC_BATCH) {
    const chunk = rows.slice(i, i + PROGRESS_SYNC_BATCH);
    const r = await api().then((m) => m.syncLearnerProgress({ body: { rows: chunk } })).catch(() => null);
    if (!r?.ok) return; // mất mạng / hết phiên: lần sau gửi lại từ mốc cũ
    for (const x of chunk) stars.delete(x.kind + ":" + String(x.id));
    const max = chunk.reduce((m, x) => Math.max(m, x.lastAt ?? 0), 0);
    const mark = i + PROGRESS_SYNC_BATCH < rows.length ? max - 1 : max;
    if (mark > 0) await createDexiePreferenceStore().set("progressSyncedAt", String(mark)).catch(() => undefined);
  }
}

/** Gộp một trang bản trên tài khoản xuống máy (đọc mỗi loại một lần); ghi nhận các loại đã đổi. */
async function mergePage(rows: readonly ProgressSyncRow[], cache: Map<LearnKind, ReadonlyMap<number, SrsProgress>>, changed: Set<LearnKind>): Promise<void> {
  for (const r of rows) {
    const local = cache.get(r.kind) ?? await learner().progressOf(r.kind);
    cache.set(r.kind, local);
    const next = mergeRemote(local.get(r.id), r);
    if (next && (await learner().saveProgress(r.kind, r.id, next)).ok) changed.add(r.kind);
  }
}

/** Kéo toàn bộ tiến độ trên tài khoản về (theo trang, khoá loại + mã mục). */
async function pull(): Promise<void> {
  const m = await api();
  const changed = new Set<LearnKind>();
  const cache = new Map<LearnKind, ReadonlyMap<number, SrsProgress>>();
  let after: { afterKind: LearnKind; afterId: number } = { afterKind: "grammar", afterId: -1 };
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const r = await m.getLearnerProgress({ query: { afterKind: after.afterKind, afterId: String(after.afterId) } });
    if (!r.ok) break;
    await mergePage(r.value.rows, cache, changed);
    const last = r.value.rows.at(-1);
    if (!r.value.more || !last) break;
    after = { afterKind: last.kind, afterId: last.id };
  }
  if (changed.size === 0) return;
  notifyLearner();
  for (const kind of changed) dispatchEvent(new CustomEvent(PROGRESS_EVENT, { detail: kind }));
}

/** Gửi ngay (một lượt chạy một lúc; `withPull` = kéo về trước). */
export function syncProgressNow(withPull = false): Promise<void> {
  running ??= (async () => {
    if (withPull) await pull().catch(() => undefined);
    await push();
  })().catch(() => undefined).finally(() => { running = null; });
  return running;
}

const schedule = (): void => {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => { timer = null; void syncProgressNow(); }, DEBOUNCE_MS);
};

/** Một mục vừa đổi sao (không đổi mốc trả lời) → gửi kèm lượt sau. */
export function markStarChanged(kind: LearnKind, id: number): void {
  if (!started) return;
  stars.add(kind + ":" + String(id));
  schedule();
}

/** Bật đồng bộ cho học viên đã đăng nhập (một lần mỗi phiên). */
export function startProgressSync(): void {
  if (started || typeof addEventListener !== "function") return;
  started = true;
  addEventListener(PROGRESS_EVENT, schedule);
  void syncProgressNow(true);
}
