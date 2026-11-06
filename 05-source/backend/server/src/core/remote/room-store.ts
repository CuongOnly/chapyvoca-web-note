/**
 * @file 05-source/backend/server/src/core/remote/room-store.ts
 * @purpose Phòng ghép điện thoại ↔ máy chiếu trong bộ nhớ (một máy chủ): mã 6 số, khoá 32 byte (so sánh hằng thời gian), một điện thoại + 3 số xác nhận, máy chiếu duyệt; người nghe gắn với khoá (điện thoại bị thay mất luồng ngay); trần phòng chưa ghép/IP, phòng chưa ghép sống 10 phút, trần lần nhập sai theo IP và số luồng SSE
 * @exports RemoteEvent, RemoteRole, Outgoing, RoomStore, RoomError, createRoomStore, ROOM_TTL_MS, PENDING_TTL_MS
 * @reuses node:crypto
 * @standards SEC-03 (kiểm quyền mỗi lần gửi), SEC-12 (token ngẫu nhiên an toàn, timingSafeEqual), SEC-21 (trần + hết hạn), rule 4 (đóng luồng khi bỏ phòng/điện thoại)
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
/** Tin gửi đi: vai trò người gửi + nội dung. */
export interface Outgoing { readonly from: RemoteRole; readonly message: unknown }
interface Sub { readonly key: string; readonly fn: Listener }
interface Phone { readonly key: string; readonly confirm: string; readonly at: number; approved: boolean }
interface Room { readonly hostKey: string; readonly owner: string; readonly createdAt: number; phone: Phone | null; expiresAt: number; readonly subs: Set<Sub> }

/** Thời gian sống của phòng đã ghép. */
export const ROOM_TTL_MS = 7_200_000;
/** Thời gian sống của phòng chưa ghép. */
const UNPAIRED_TTL_MS = 600_000;
/** Điện thoại chờ duyệt giữ chỗ trong khoảng này (lượt xin vào khác bị từ chối). */
export const PENDING_TTL_MS = 60_000;
const MAX_ROOMS = 500;
const MAX_ROOMS_PER_OWNER = 3;
const MAX_SUBS = 2000;
const FAIL_WINDOW_MS = 60_000;
const MAX_FAILS_PER_CLIENT = 30;
const MAX_FAILS_GLOBAL = 2000;
const CODE_SPACE = 1_000_000;
const CONFIRM_SPACE = 1000;
const KEY_BYTES = 32;
const CODE_DIGITS = 6;
const CONFIRM_DIGITS = 3;

/** Kho phòng. */
export interface RoomStore {
  create(now: number, owner: string): { readonly code: string; readonly hostKey: string } | RoomError;
  join(code: string, now: number, client: string): { readonly phoneKey: string; readonly confirm: string } | RoomError;
  approve(code: string, hostKey: string, ok: boolean, now: number): true | RoomError;
  send(code: string, key: string, out: Outgoing, now: number): true | RoomError;
  listen(code: string, key: string, now: number, fn: Listener): (() => void) | RoomError;
  roleOf(code: string, key: string, now: number): RemoteRole | RoomError;
  close(code: string, hostKey: string, now: number): true | RoomError;
}

/** So sánh khoá hằng thời gian. */
function same(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

const newKey = (): string => randomBytes(KEY_BYTES).toString("base64url");
const digits = (space: number, n: number): string => String(randomInt(space)).padStart(n, "0");
/** Vai trò hiện tại của khoá (điện thoại theo khoá MỚI NHẤT). */
const roleIn = (r: Room, k: string): RemoteRole | null => (same(r.hostKey, k) ? "host" : r.phone && same(r.phone.key, k) ? "phone" : null);

/** Gửi sự kiện cho người nghe có vai trò `to` — vai trò tính lại mỗi lần từ khoá. */
function emit(room: Room, to: RemoteRole, e: RemoteEvent): void {
  for (const s of room.subs) if (roleIn(room, s.key) === to) s.fn(e);
}

/** Đếm lần nhập mã sai trong một cửa sổ: theo IP (chặn người dò) + trần toàn máy chủ rất cao (chốt cuối). */
class FailWindow {
  private start = 0;
  private total = 0;
  private readonly perClient = new Map<string, number>();
  /** Client này (hoặc cả máy chủ) đã vượt trần trong cửa sổ hiện tại? */
  tripped(now: number, client: string): boolean {
    if (now - this.start > FAIL_WINDOW_MS) { this.start = now; this.total = 0; this.perClient.clear(); }
    return this.total >= MAX_FAILS_GLOBAL || (this.perClient.get(client) ?? 0) >= MAX_FAILS_PER_CLIENT;
  }
  /** Ghi một lần sai của client. */
  add(client: string): void { this.total += 1; this.perClient.set(client, (this.perClient.get(client) ?? 0) + 1); }
}

/** Cài đặt trong bộ nhớ. */
class MemoryRooms implements RoomStore {
  private readonly rooms = new Map<string, Room>();
  private readonly fails = new FailWindow();
  private subs = 0;

  /** Mở phòng mới (dọn phòng hết hạn; đầy → bỏ phòng chưa ghép cũ nhất). */
  create(now: number, owner: string): { readonly code: string; readonly hostKey: string } | RoomError {
    for (const code of [...this.rooms.keys()]) this.live(code, now);
    if ([...this.rooms.values()].filter((r) => r.owner === owner && !r.phone?.approved).length >= MAX_ROOMS_PER_OWNER) return "busy"; // phòng đã ghép không tính (nhiều lớp chung một IP)
    if (this.rooms.size >= MAX_ROOMS && !this.evictUnpaired()) return "busy";
    let code = digits(CODE_SPACE, CODE_DIGITS);
    while (this.rooms.has(code)) code = digits(CODE_SPACE, CODE_DIGITS);
    const hostKey = newKey();
    this.rooms.set(code, { hostKey, owner, createdAt: now, phone: null, expiresAt: now + UNPAIRED_TTL_MS, subs: new Set() });
    return { code, hostKey };
  }

  /** Điện thoại xin vào: đã có điện thoại (đã duyệt hoặc đang chờ) → taken. */
  join(code: string, now: number, client: string): { readonly phoneKey: string; readonly confirm: string } | RoomError {
    if (this.fails.tripped(now, client)) return "busy";
    const r = this.live(code, now);
    if (!r) { this.fails.add(client); return "not_found"; }
    if (r.phone && (r.phone.approved || now - r.phone.at < PENDING_TTL_MS)) return "taken";
    if (r.phone) { this.endSubs(r, r.phone.key, true); r.phone = null; }
    const phone: Phone = { key: newKey(), confirm: digits(CONFIRM_SPACE, CONFIRM_DIGITS), at: now, approved: false };
    r.phone = phone;
    emit(r, "host", { type: "joined", data: { confirm: phone.confirm } });
    return { phoneKey: phone.key, confirm: phone.confirm };
  }

  /** Máy chiếu duyệt (phòng sống 2 giờ từ đây) / từ chối (đóng luồng điện thoại). */
  approve(code: string, hostKey: string, ok: boolean, now: number): true | RoomError {
    const r = this.live(code, now);
    if (!r || !same(r.hostKey, hostKey) || !r.phone || r.phone.approved) return "not_found";
    if (!ok) { emit(r, "phone", { type: "rejected" }); this.endSubs(r, r.phone.key, true); r.phone = null; return true; }
    r.phone.approved = true;
    r.expiresAt = now + ROOM_TTL_MS;
    emit(r, "phone", { type: "approved" });
    return true;
  }

  /** Chuyển tin cho bên kia (chỉ khi điện thoại đã được duyệt). */
  send(code: string, key: string, out: Outgoing, now: number): true | RoomError {
    const r = this.live(code, now);
    if (!r || roleIn(r, key) !== out.from) return "not_found";
    if (!r.phone?.approved) return "forbidden";
    emit(r, out.from === "host" ? "phone" : "host", { type: "message", data: out.message });
    return true;
  }

  /** Đăng ký người nghe SSE (một luồng mỗi khoá — luồng cũ bị đóng); trả hàm gỡ. */
  listen(code: string, key: string, now: number, fn: Listener): (() => void) | RoomError {
    const r = this.live(code, now);
    if (!r || !roleIn(r, key)) return "not_found";
    this.endSubs(r, key, true);
    if (this.subs >= MAX_SUBS) return "busy";
    const sub: Sub = { key, fn };
    r.subs.add(sub);
    this.subs += 1;
    return () => { if (r.subs.delete(sub)) this.subs -= 1; };
  }

  /** Vai trò của khoá. */
  roleOf(code: string, key: string, now: number): RemoteRole | RoomError {
    const r = this.live(code, now);
    return (r && roleIn(r, key)) ?? "not_found";
  }

  /** Đóng phòng (máy chiếu): báo closed cho mọi luồng rồi xoá. */
  close(code: string, hostKey: string, now: number): true | RoomError {
    const r = this.live(code, now);
    if (!r || !same(r.hostKey, hostKey)) return "not_found";
    this.remove(code, r);
    return true;
  }

  /** Phòng còn hạn (hết hạn → đóng mọi luồng rồi xoá). */
  private live(code: string, now: number): Room | undefined {
    const r = this.rooms.get(code);
    if (!r || r.expiresAt > now) return r;
    this.remove(code, r);
    return undefined;
  }

  /** Báo closed cho mọi luồng, gỡ chúng và xoá phòng. */
  private remove(code: string, r: Room): void {
    for (const s of [...r.subs]) { r.subs.delete(s); this.subs -= 1; s.fn({ type: "closed" }); }
    this.rooms.delete(code);
  }

  /** Gỡ các luồng của một khoá (notify → gửi closed để luồng tự kết thúc). */
  private endSubs(r: Room, key: string, notify: boolean): void {
    for (const s of [...r.subs]) {
      if (!same(s.key, key)) continue;
      r.subs.delete(s);
      this.subs -= 1;
      if (notify) s.fn({ type: "closed" });
    }
  }

  /** Bỏ phòng chưa ghép cũ nhất; false nếu không có. */
  private evictUnpaired(): boolean {
    let oldest: [string, Room] | null = null;
    for (const entry of this.rooms) if (!entry[1].phone?.approved && (!oldest || entry[1].createdAt < oldest[1].createdAt)) oldest = entry;
    if (!oldest) return false;
    this.remove(oldest[0], oldest[1]);
    return true;
  }
}

/** Tạo kho phòng. */
export function createRoomStore(): RoomStore {
  return new MemoryRooms();
}
