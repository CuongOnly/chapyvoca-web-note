/**
 * @file 05-source/frontend/api-client/src/sync/to-server-event.ts
 * @purpose Đổi một sự kiện cục bộ sang hình dạng máy chủ: id học sinh/tổ cục bộ → id máy chủ (thiếu thì bỏ khoá), thời điểm từ HLC, payload phẳng; loại sự kiện máy chủ không nhận → null
 * @exports ServerEvent, toServerEvent
 * @reuses @classplay/schemas (ClassEvent, SYNC_EVENT_TYPES), storage (ClassLink)
 * @standards TS-03, SEC-01 (chỉ id, không tên học sinh), openspec sync-v1
 * @change openspec/changes/sync-v1
 */
import { SYNC_EVENT_TYPES, type ClassEvent } from "@classplay/schemas";
import type { ClassLink } from "@classplay/storage";

/** Sự kiện gửi lên `sync-events`. */
export interface ServerEvent {
  readonly seq: number;
  readonly type: (typeof SYNC_EVENT_TYPES)[number];
  readonly payload: Readonly<Record<string, string | number | boolean | Readonly<Record<string, string | number | boolean>>>>;
  readonly at: string;
}

const SERVER_TYPES: ReadonlySet<string> = new Set(SYNC_EVENT_TYPES);

/** Loại có trên máy chủ? */
function isServerType(t: string): t is ServerEvent["type"] {
  return SERVER_TYPES.has(t);
}

/** Đổi id theo bảng ánh xạ; thiếu → undefined. */
function mapId(table: Readonly<Record<string, string>>, id: unknown): string | undefined {
  return typeof id === "string" ? new Map(Object.entries(table)).get(id) : undefined;
}

type Value = ServerEvent["payload"][string];
type Scalar = string | number | boolean;

/** Giá trị vô hướng? */
const isScalar = (v: unknown): v is Scalar => typeof v === "string" || typeof v === "number" || typeof v === "boolean";

/** Một cặp khoá/giá trị của payload máy chủ, hoặc null để bỏ. */
function mapEntry(k: string, v: unknown, link: ClassLink): readonly [string, Value] | null {
  if (k === "studentId" || k === "teamId") {
    const mapped = mapId(k === "studentId" ? link.students : link.teams, v);
    return mapped === undefined ? null : [k, mapped];
  }
  if (isScalar(v)) return [k, v];
  if (typeof v !== "object" || v === null) return null;
  return [k, Object.fromEntries(Object.entries(v).filter((e): e is [string, Scalar] => isScalar(e[1])))];
}

/** Payload đã ánh xạ id (giữ giá trị vô hướng và đối tượng một tầng). */
function mapPayload(payload: object, link: ClassLink): ServerEvent["payload"] {
  return Object.fromEntries(Object.entries(payload).flatMap(([k, v]) => { const e = mapEntry(k, v, link); return e ? [e] : []; }));
}

/** Sự kiện cho máy chủ, hoặc null nếu máy chủ không lưu loại này (vẫn chỉ ở máy). */
export function toServerEvent(e: ClassEvent, link: ClassLink): ServerEvent | null {
  if (!isServerType(e.type)) return null;
  return { seq: e.seq, type: e.type, payload: mapPayload(e.payload, link), at: new Date(e.hlc.wallMs).toISOString() };
}
