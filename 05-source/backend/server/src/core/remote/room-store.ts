/**
 * @file 05-source/backend/server/src/core/remote/room-store.ts
 * @purpose Phòng ghép điện thoại ↔ máy chiếu trong bộ nhớ (một máy chủ): mã 6 số, khoá 32 byte (so sánh hằng thời gian), một điện thoại, phải được máy chiếu duyệt, hết hạn 2 giờ, trần số phòng; chuyển tin cho bên kia qua người nghe SSE
 * @exports RemoteEvent, RemoteRole, RoomStore, RoomError, createRoomStore, ROOM_TTL_MS
 * @reuses node:crypto
 * @standards SEC-12 (token ngẫu nhiên an toàn, timingSafeEqual), SEC-21 (trần + hết hạn), ALG (dọn theo thời gian)
 * @change openspec/changes/phone-remote
 */
import { randomBytes, randomInt, timingSafeEqual } from "node:crypto";

/** Vai trò của một khoá. */
export type RemoteRole = "host" | "phone";

/** Sự kiện gửi qua SSE. */
export interface RemoteEvent { readonly type: "joined" | "approved" | "rejected" | "message" | "closed"; readonly data?: unknown }

/** Lỗi dự kiến. */
export type RoomError = "not_found" | "forbidden" | "busy" | "taken";

type Listener = (e: RemoteEvent) => void;
interface Room { readonly hostKey: string; phone: { readonly key: string; approved: boolean } | null; readonly expiresAt: number; readonly listeners: Map<Listener, RemoteRole> }

/** Thời gian sống của một phòng. */
export const ROOM_TTL_MS = 7_200_000;
const MAX_ROOMS = 500;
const CODE_SPACE = 1_000_000;
const KEY_BYTES = 32;
const CODE_DIGITS = 6;

/** Kho phòng. */
export interface RoomStore {
  create(now: number): { readonly code: string; readonly hostKey: string } | RoomError;
  join(code: string, now: number): { readonly phoneKey: string } | RoomError;
  approve(code: string, hostKey: string, ok: boolean): true | RoomError;
  send(code: string, key: string, role: RemoteRole, message: unknown): true | RoomError;
  listen(code: string, key: string, now: number, fn: Listener): (() => void) | RoomError;
  roleOf(code: string, key: string): RemoteRole | RoomError;
  close(code: string, hostKey: string): true | RoomError;
}

/** So sánh khoá hằng thời gian. */
function same(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** Gửi một sự kiện tới mọi người nghe có vai trò `to`. */
function emit(room: Room, to: RemoteRole, e: RemoteEvent): void {
  for (const [fn, role] of room.listeners) if (role === to) fn(e);
}

const newKey = (): string => randomBytes(KEY_BYTES).toString("base64url");
const newCode = (): string => String(randomInt(CODE_SPACE)).padStart(CODE_DIGITS, "0");
const roleIn = (r: Room, k: string): RemoteRole | null => (same(r.hostKey, k) ? "host" : r.phone && same(r.phone.key, k) ? "phone" : null);

/** Cài đặt trong bộ nhớ. */
class MemoryRooms implements RoomStore {
  private readonly rooms = new Map<string, Room>();

  /** Mở phòng mới (dọn phòng hết hạn trước). */
  create(now: number): { readonly code: string; readonly hostKey: string } | RoomError {
    for (const code of [...this.rooms.keys()]) this.live(code, now);
    if (this.rooms.size >= MAX_ROOMS) return "busy";
    let code = newCode();
    while (this.rooms.has(code)) code = newCode();
    const hostKey = newKey();
    this.rooms.set(code, { hostKey, phone: null, expiresAt: now + ROOM_TTL_MS, listeners: new Map() });
    return { code, hostKey };
  }

  /** Điện thoại xin vào (thay điện thoại đang chờ; đã có điện thoại được duyệt → taken). */
  join(code: string, now: number): { readonly phoneKey: string } | RoomError {
    const r = this.live(code, now);
    if (!r) return "not_found";
    if (r.phone?.approved) return "taken";
    r.phone = { key: newKey(), approved: false };
    emit(r, "host", { type: "joined" });
    return { phoneKey: r.phone.key };
  }

  /** Máy chiếu duyệt / từ chối. */
  approve(code: string, hostKey: string, ok: boolean): true | RoomError {
    const r = this.rooms.get(code);
    if (!r || !same(r.hostKey, hostKey) || !r.phone) return "not_found";
    if (ok) { r.phone.approved = true; emit(r, "phone", { type: "approved" }); return true; }
    emit(r, "phone", { type: "rejected" });
    r.phone = null;
    return true;
  }

  /** Chuyển tin cho bên kia (chỉ khi điện thoại đã được duyệt). */
  send(code: string, key: string, from: RemoteRole, message: unknown): true | RoomError {
    const r = this.rooms.get(code);
    if (!r || roleIn(r, key) !== from) return "not_found";
    if (!r.phone?.approved) return "forbidden";
    emit(r, from === "host" ? "phone" : "host", { type: "message", data: message });
    return true;
  }

  /** Đăng ký người nghe SSE; trả hàm gỡ. */
  listen(code: string, key: string, now: number, fn: Listener): (() => void) | RoomError {
    const r = this.live(code, now);
    const who = r ? roleIn(r, key) : null;
    if (!r || !who) return "not_found";
    r.listeners.set(fn, who);
    return () => { r.listeners.delete(fn); };
  }

  /** Vai trò của khoá. */
  roleOf(code: string, key: string): RemoteRole | RoomError {
    const r = this.rooms.get(code);
    return (r && roleIn(r, key)) ?? "not_found";
  }

  /** Đóng phòng (máy chiếu). */
  close(code: string, hostKey: string): true | RoomError {
    const r = this.rooms.get(code);
    if (!r || !same(r.hostKey, hostKey)) return "not_found";
    emit(r, "phone", { type: "closed" });
    this.rooms.delete(code);
    return true;
  }

  /** Phòng còn hạn (hết hạn → báo closed cho cả hai bên rồi xoá). */
  private live(code: string, now: number): Room | undefined {
    const r = this.rooms.get(code);
    if (!r || r.expiresAt > now) return r;
    emit(r, "phone", { type: "closed" });
    emit(r, "host", { type: "closed" });
    this.rooms.delete(code);
    return undefined;
  }
}

/** Tạo kho phòng. */
export function createRoomStore(): RoomStore {
  return new MemoryRooms();
}
