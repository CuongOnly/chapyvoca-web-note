/**
 * @file 05-source/frontend/app-classroom/src/features/remote-host/model.ts
 * @purpose Máy chiếu làm chủ phòng remote: mở phòng (mã 6 số), nghe SSE (điện thoại xin vào → giáo viên duyệt), nhận lệnh (đã kiểm Zod) và gửi trạng thái tiết xuống điện thoại (gộp tối đa ~4 lần/giây); khoá chỉ ở bộ nhớ
 * @exports RemoteHostState, RemoteHost, createRemoteHost
 * @reuses api-client (createRemoteRoom, approveRemote, sendRemote, closeRemoteRoom, openRemoteEvents), schemas (remoteCommandSchema, RemoteCommand, RemoteState)
 * @standards SEC-01 (khoá không lưu/không log), rule 4 (dừng = đóng luồng + phòng + timer), ALG (gộp gửi), openspec phone-remote
 * @change openspec/changes/phone-remote
 */
import { approveRemote, closeRemoteRoom, createRemoteRoom, openRemoteEvents, sendRemote } from "@classplay/api-client";
import { remoteCommandSchema, type RemoteCommand, type RemoteState } from "@classplay/schemas";

/** Trạng thái kết nối của máy chiếu. */
export type RemoteHostState =
  | { readonly kind: "off" } | { readonly kind: "opening" } | { readonly kind: "error" }
  | { readonly kind: "waiting"; readonly code: string } | { readonly kind: "asking"; readonly code: string; readonly confirm: string } | { readonly kind: "connected"; readonly code: string };

/** Máy chiếu làm chủ phòng. */
export interface RemoteHost {
  start(): void;
  approve(ok: boolean): void;
  publish(state: RemoteState): void;
  stop(): void;
  subscribe(l: () => void): () => void;
  getSnapshot(): RemoteHostState;
}

const PUBLISH_GAP_MS = 250;

/** 3 số xác nhận trong sự kiện joined ("" nếu thiếu). */
const confirmOf = (data: unknown): string => (typeof data === "object" && data !== null && "confirm" in data && typeof data.confirm === "string" ? data.confirm : "");

/** Cài đặt. */
class Host implements RemoteHost {
  private state: RemoteHostState = { kind: "off" };
  private room: { readonly code: string; readonly key: string; readonly ctrl: AbortController } | null = null;
  private pending: RemoteState | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private readonly listeners = new Set<() => void>();
  /** Tăng mỗi lần dừng: lời hồi đáp của lần start() cũ bị bỏ (không mở luồng trên host đã dừng). */
  private generation = 0;

  /** Tạo với bộ nhận lệnh. */
  constructor(private readonly onCommand: (c: RemoteCommand) => void) {}

  /** Mở phòng và nghe sự kiện. */
  start(): void {
    if (this.room || this.state.kind === "opening") return;
    const gen = this.generation;
    this.set({ kind: "opening" });
    void createRemoteRoom().then((r) => {
      if (gen !== this.generation) { if (r.ok) void closeRemoteRoom({ params: { code: r.value.code }, body: { key: r.value.hostKey } }); return; }
      if (!r.ok) { this.set({ kind: "error" }); return; }
      const room = { code: r.value.code, key: r.value.hostKey, ctrl: new AbortController() };
      this.room = room;
      this.set({ kind: "waiting", code: room.code });
      void openRemoteEvents(room.code, room.key, (e) => { this.onEvent(e.type, e.data); }, room.ctrl.signal);
    });
  }

  /** Cho phép / từ chối điện thoại đang chờ. */
  approve(ok: boolean): void {
    const room = this.room;
    if (!room) return;
    const gen = this.generation;
    void approveRemote({ params: { code: room.code }, body: { key: room.key, approve: ok } }).then((r) => { if (gen === this.generation) this.set(r.ok && ok ? { kind: "connected", code: room.code } : { kind: "waiting", code: room.code }); });
  }

  /** Gửi trạng thái (gộp các thay đổi dồn dập). */
  publish(s: RemoteState): void {
    this.pending = s;
    this.timer ??= setTimeout(() => { this.flush(); }, PUBLISH_GAP_MS);
  }

  /** Tắt: dừng timer, đóng luồng và phòng. */
  stop(): void {
    const room = this.teardown();
    if (room) void closeRemoteRoom({ params: { code: room.code }, body: { key: room.key } });
  }

  /** Đăng ký nghe thay đổi. */
  subscribe(l: () => void): () => void { this.listeners.add(l); return () => { this.listeners.delete(l); }; }

  /** Trạng thái hiện tại. */
  getSnapshot(): RemoteHostState { return this.state; }

  private set(s: RemoteHostState): void { this.state = s; for (const l of this.listeners) l(); }

  /** Dừng timer + luồng, quên phòng; trả phòng cũ (nếu có) để đóng trên server. */
  private teardown(): { readonly code: string; readonly key: string } | null {
    this.generation += 1;
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.pending = null;
    const room = this.room;
    room?.ctrl.abort();
    this.room = null;
    this.set({ kind: "off" });
    return room;
  }

  private flush(): void {
    this.timer = null;
    const room = this.room;
    if (!room || this.state.kind !== "connected" || !this.pending) return;
    const message = this.pending;
    this.pending = null;
    void sendRemote({ params: { code: room.code }, body: { key: room.key, message } });
  }

  private onEvent(type: string, data: unknown): void {
    const room = this.room;
    if (!room) return;
    if (type === "joined") this.set({ kind: "asking", code: room.code, confirm: confirmOf(data) });
    else if (type === "closed") this.teardown();
    else if (type === "message") { const c = remoteCommandSchema.safeParse(data); if (c.success) this.onCommand(c.data); }
  }
}

/** Tạo bộ điều khiển; onCommand nhận lệnh đã kiểm. */
export function createRemoteHost(onCommand: (c: RemoteCommand) => void): RemoteHost {
  return new Host(onCommand);
}
