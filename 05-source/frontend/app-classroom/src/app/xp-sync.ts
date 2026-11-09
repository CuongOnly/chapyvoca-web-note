/**
 * @file 05-source/frontend/app-classroom/src/app/xp-sync.ts
 * @purpose Gửi XP đã học trên máy lên tài khoản học viên (để học trên máy khác vẫn tính + bảng thi đua): đọc hoạt động mới hơn mốc đã gửi theo chỉ mục thời gian (preferences "xpSyncedAt"), gửi từng lô ≤ 200 cũ trước, dời mốc sau mỗi lô server nhận (không mất dòng cũ); gom các lần ghi XP liền nhau (2 s); báo hoàn thành phần (cấp × nhóm chủ đề) một lần mỗi phiên — khách: không làm gì
 * @exports startXpSync, syncXpNow, reportSection
 * @reuses @classplay/api-client (nạp lười), @classplay/storage (preferences), app/learner (learner, XP_EVENT)
 * @standards rule 5 (chỉ trang công khai, chỉ khi đã đăng nhập), SEC-01 (không S1), ALG (gom + idempotent theo id), ADR-0017
 * @change openspec/changes/add-learner-league
 */
import type { TopicGroupKey, XpEvent, ZhLevel } from "@classplay/schemas";
import { createDexiePreferenceStore } from "@classplay/storage";
import { learner, XP_EVENT } from "./learner";

const BATCH = 200;
const MAX_BATCHES = 25;
const DEBOUNCE_MS = 2000;
const api = () => import("@classplay/api-client");
let started = false;
let timer: ReturnType<typeof setTimeout> | null = null;
let running: Promise<void> | null = null;
const reported = new Set<string>();

/** Mốc (ms) của hoạt động mới nhất đã gửi. */
async function syncedAt(): Promise<number> {
  const raw = await createDexiePreferenceStore().get("xpSyncedAt").catch(() => null);
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/** Gửi một lô hoạt động mới hơn `since`; trả mốc mới hoặc null khi hết / lỗi. */
async function sendBatch(since: number): Promise<number | null> {
  const rows = await learner().activitySince(since, BATCH);
  if (rows.length === 0) return null;
  const events: XpEvent[] = rows.filter((r) => r.xp > 0).map((r) => ({ id: `${String(r.at)}-${r.kind}`, day: r.day, kind: r.kind, xp: r.xp }));
  const r = events.length ? await api().then((m) => m.syncLearnerXp({ body: { events } })).catch(() => null) : { ok: true };
  if (!r?.ok) return null; // mất mạng / hết phiên: lần sau gửi lại từ mốc cũ (server bỏ trùng)
  const max = rows.reduce((m, x) => Math.max(m, x.at), since);
  const last = rows.length === BATCH ? max - 1 : max; // lô bị cắt: lùi 1 ms để không bỏ dòng cùng mốc (server bỏ trùng)
  await createDexiePreferenceStore().set("xpSyncedAt", String(last)).catch(() => undefined);
  return last;
}

/** Gửi ngay mọi XP chưa gửi, từng lô theo thời gian (một lượt chạy một lúc; tối đa MAX_BATCHES lô mỗi lượt). */
export function syncXpNow(): Promise<void> {
  running ??= (async () => {
    let since: number | null = await syncedAt();
    for (let i = 0; i < MAX_BATCHES && since !== null; i += 1) since = await sendBatch(since);
  })().catch(() => undefined).finally(() => { running = null; });
  return running;
}

/** Bật đồng bộ cho học viên đã đăng nhập (gọi một lần sau khi biết là học viên). */
export function startXpSync(): void {
  if (started || typeof addEventListener !== "function") return;
  started = true;
  addEventListener(XP_EVENT, () => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => { timer = null; void syncXpNow(); }, DEBOUNCE_MS);
  });
  void syncXpNow();
}

/** Báo hoàn thành một phần (chỉ khi đồng bộ đã bật = học viên; mỗi phần một lần mỗi phiên). */
export function reportSection(level: ZhLevel, topic: TopicGroupKey): void {
  const key = `${level}:${topic}`;
  if (!started || reported.has(key)) return;
  reported.add(key);
  void api().then((m) => m.completeSection({ body: { level, topic } })).catch(() => { reported.delete(key); });
}
