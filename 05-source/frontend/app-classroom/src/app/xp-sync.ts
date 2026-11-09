/**
 * @file 05-source/frontend/app-classroom/src/app/xp-sync.ts
 * @purpose Gửi XP đã học trên máy lên tài khoản học viên (để học trên máy khác vẫn tính + bảng thi đua): đọc hoạt động mới hơn mốc đã gửi (preferences "xpSyncedAt"), gửi lô ≤ 200, dời mốc khi server nhận; gom các lần ghi XP liền nhau (2 s); báo hoàn thành phần (cấp × nhóm chủ đề) một lần mỗi phiên — khách: không làm gì
 * @exports startXpSync, syncXpNow, reportSection
 * @reuses @classplay/api-client (nạp lười), @classplay/storage (preferences), app/learner (learner, XP_EVENT)
 * @standards rule 5 (chỉ trang công khai, chỉ khi đã đăng nhập), SEC-01 (không S1), ALG (gom + idempotent theo id), ADR-0017
 * @change openspec/changes/add-learner-league
 */
import type { TopicGroupKey, XpEvent, ZhLevel } from "@classplay/schemas";
import { createDexiePreferenceStore } from "@classplay/storage";
import { learner, XP_EVENT } from "./learner";

const BATCH = 200;
const RECENT = 1000;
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

/** Hoạt động chưa gửi → sự kiện XP (id = mốc + loại: gửi lại không cộng hai lần). */
async function pending(): Promise<{ readonly events: XpEvent[]; readonly last: number }> {
  const since = await syncedAt();
  const rows = (await learner().recentActivity(RECENT)).filter((r) => r.at > since && r.xp > 0);
  const events = rows.map((r) => ({ id: `${String(r.at)}-${r.kind}`, day: r.day, kind: r.kind, xp: r.xp }));
  return { events, last: rows.reduce((m, r) => Math.max(m, r.at), since) };
}

/** Gửi ngay mọi XP chưa gửi (một lượt chạy một lúc). */
export function syncXpNow(): Promise<void> {
  running ??= (async () => {
    const { events, last } = await pending();
    for (let i = 0; i < events.length; i += BATCH) {
      const r = await api().then((m) => m.syncLearnerXp({ body: { events: events.slice(i, i + BATCH) } })).catch(() => null);
      if (!r?.ok) return; // mất mạng / hết phiên: lần sau gửi lại (server bỏ trùng)
    }
    await createDexiePreferenceStore().set("xpSyncedAt", String(last)).catch(() => undefined);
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
