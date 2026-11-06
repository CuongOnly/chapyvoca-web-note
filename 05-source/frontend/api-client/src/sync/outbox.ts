/**
 * @file 05-source/frontend/api-client/src/sync/outbox.ts
 * @purpose Gửi sự kiện chưa đồng bộ lên máy chủ: theo tiết học → lớp (liên kết) → phiên máy chủ → lô ≤ 500 theo thiết bị (idempotent theo thiết bị+seq, thử lại full jitter); thành công mới đánh dấu đã đồng bộ — mất mạng giữa chừng gửi lại không nhân đôi
 * @exports SyncDeps, SyncReport, flushOutbox
 * @reuses sync/class-link, sync/to-server-event, endpoints/sessions (startSession, syncEvents), http/retry, storage (Repos)
 * @standards ALG-11, SQL-05, rule 5 (chỉ gọi khi giáo viên bấm đồng bộ, không trong tiết), openspec sync-v1 "No loss and no duplicates"
 * @change openspec/changes/sync-v1
 */
import type { ClassEvent } from "@classplay/schemas";
import type { ClassLink, Repos } from "@classplay/storage";
import { startSession } from "../endpoints/sessions/start-session.api";
import { syncEvents } from "../endpoints/sessions/sync-events.api";
import { err, ok, type ApiResult } from "../http/result";
import { withRetry } from "../http/retry";
import { ensureClassLink } from "./class-link";
import { toServerEvent } from "./to-server-event";

/** Kho cần cho đồng bộ. */
export type SyncDeps = Pick<Repos, "classes" | "events" | "sync">;

/** Kết quả: số sự kiện đã gửi + số sự kiện chỉ ở máy (phiên cũ / loại máy chủ không nhận). */
export interface SyncReport { readonly sent: number; readonly localOnly: number }

const BATCH = 500;

/** Gom theo khoá, giữ thứ tự (không dùng Map.groupBy ES2024: máy cũ / trình duyệt trong Zalo). */
function groupBy<T>(items: readonly T[], key: (x: T) => string): Map<string, T[]> {
  const out = new Map<string, T[]>();
  for (const x of items) { const k = key(x); const list = out.get(k); if (list) list.push(x); else out.set(k, [x]); }
  return out;
}
const MAX_ROUNDS = 40;

/** Phiên máy chủ cho một tiết (mở lần đầu, lưu vào liên kết). */
async function serverSession(link: ClassLink, sessionId: string, deps: SyncDeps): Promise<ApiResult<string>> {
  const known = new Map(Object.entries(link.sessions)).get(sessionId);
  if (known) return ok(known);
  const r = await withRetry(() => startSession({ body: { classId: link.serverClassId, subject: "math", clientKey: sessionId } }));
  if (!r.ok) return r;
  await deps.sync.saveLink({ ...link, sessions: { ...link.sessions, [sessionId]: r.value.sessionId } });
  return ok(r.value.sessionId);
}

/** Gửi sự kiện của một tiết (đã có liên kết), theo từng thiết bị. */
async function pushSession(events: readonly ClassEvent[], link: ClassLink, serverId: string): Promise<ApiResult<number>> {
  let sent = 0;
  const byDevice = groupBy(events, (e) => e.deviceId);
  for (const [deviceId, list] of byDevice) {
    const batch = list.flatMap((e) => { const s = toServerEvent(e, link); return s ? [s] : []; });
    if (batch.length === 0) continue;
    const r = await withRetry(() => syncEvents({ params: { sessionId: serverId }, body: { deviceId, events: batch } }));
    if (!r.ok) return r;
    sent += batch.length;
  }
  return ok(sent);
}

/** Một tiết: tìm lớp, liên kết, phiên, gửi; trả số đã gửi (null = phiên cũ không thuộc lớp nào). */
async function flushSession(sessionId: string, events: readonly ClassEvent[], deps: SyncDeps): Promise<ApiResult<number | null>> {
  const lesson = await deps.sync.lessonOf(sessionId);
  const cls = lesson ? await deps.classes.get(lesson.classId) : undefined;
  if (!cls) return ok(null);
  const link = await ensureClassLink(cls, deps.sync);
  if (!link.ok) return link;
  const sid = await serverSession(link.value, sessionId, deps);
  if (!sid.ok) return sid;
  const fresh = (await deps.sync.linkOf(cls.id)) ?? link.value;
  return pushSession(events, fresh, sid.value);
}

/** Gửi hết hàng đợi (từng lô ≤ 500, cũ nhất trước); dừng ở lỗi đầu tiên, phần đã gửi được giữ. */
export async function flushOutbox(deps: SyncDeps): Promise<ApiResult<SyncReport>> {
  let sent = 0;
  let localOnly = 0;
  for (let round = 0; round < MAX_ROUNDS; round += 1) {
    const pending = await deps.events.unsynced(BATCH);
    if (pending.length === 0) return ok({ sent, localOnly });
    for (const [sessionId, list] of groupBy(pending, (e) => e.sessionId)) {
      const r = await flushSession(sessionId, list, deps);
      if (!r.ok) return err(r.error);
      if (r.value === null) localOnly += list.length; else { sent += r.value; localOnly += list.length - r.value; }
      await deps.events.markSynced(list.map((e) => ({ deviceId: e.deviceId, seq: e.seq })));
    }
  }
  return ok({ sent, localOnly });
}
