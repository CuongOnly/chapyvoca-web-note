/**
 * @file 05-source/frontend/app-classroom/src/routes/remote/remote-link.ts
 * @purpose Điện thoại vào phòng remote: nhập mã → xin vào → chờ máy chiếu cho phép → nhận trạng thái tiết (đã kiểm Zod) và gửi lệnh; giữ màn hình sáng (Wake Lock nếu có); khoá chỉ ở bộ nhớ
 * @exports PhoneState, RemoteClient, createRemoteLink
 * @reuses api-client (joinRemoteRoom, sendRemote, openRemoteEvents), schemas (remoteStateSchema, RemoteCommand, RemoteState), routes/remote/wake-lock
 * @standards SEC-01 (không lưu khoá), MOB-09 (wake lock + thông báo khi không có), rule 4 (dừng = đóng luồng, nhả wake lock)
 * @change openspec/changes/phone-remote
 */
import { joinRemoteRoom, openRemoteEvents, sendRemote } from "@classplay/api-client";
import { remoteStateSchema, type RemoteCommand, type RemoteState } from "@classplay/schemas";
import { keepAwake } from "./wake-lock";

/** Trạng thái của điện thoại. */
export type PhoneState =
  | { readonly kind: "code"; readonly error?: "notFound" | "taken" | "rejected" | "closed" | "network" }
  | { readonly kind: "waiting"; readonly confirm: string } | { readonly kind: "ready"; readonly lesson: RemoteState | null; readonly awake: boolean };

/** Điện thoại điều khiển. */
export interface RemoteClient {
  join(code: string): void;
  send(c: RemoteCommand): void;
  stop(): void;
  subscribe(l: () => void): () => void;
  getSnapshot(): PhoneState;
}

const NOT_FOUND = 404;
const TAKEN = 409;

/** Tạo liên kết điện thoại ↔ máy chiếu. */
export function createRemoteLink(): RemoteClient {
  let state: PhoneState = { kind: "code" };
  let room: { code: string; key: string; ctrl: AbortController; release: () => void } | null = null;
  const listeners = new Set<() => void>();
  let generation = 0; // tăng khi stop(): bỏ lời hồi đáp join đến muộn
  let joining = false;
  const set = (s: PhoneState): void => { state = s; for (const l of listeners) l(); };
  const end = (error: "rejected" | "closed" | "network"): void => { room?.ctrl.abort(); room?.release(); room = null; set({ kind: "code", error }); };
  const onEvent = (type: string, data: unknown): void => {
    if (!room) return;
    if (type === "approved" && state.kind === "waiting") void keepAwake().then((w) => { if (room) { room.release(); room.release = w.release; set({ kind: "ready", lesson: null, awake: w.supported }); } else w.release(); });
    else if (type === "rejected" || type === "closed") end(type);
    else if (type === "message" && state.kind === "ready") { const s = remoteStateSchema.safeParse(data); if (s.success) set({ ...state, lesson: s.data }); }
  };
  return {
    join(code) {
      if (room || joining) return;
      joining = true;
      const gen = generation;
      void joinRemoteRoom({ params: { code } }).then((r) => {
        joining = false;
        if (gen !== generation) return; // đã dừng trong lúc chờ: server tự bỏ chỗ chờ sau 60 s
        if (!r.ok) { set({ kind: "code", error: r.error.status === NOT_FOUND ? "notFound" : r.error.status === TAKEN ? "taken" : "network" }); return; }
        room = { code, key: r.value.phoneKey, ctrl: new AbortController(), release: () => undefined };
        set({ kind: "waiting", confirm: r.value.confirm });
        void openRemoteEvents(code, room.key, (e) => { onEvent(e.type, e.data); }, room.ctrl.signal).then((ok) => { if (room && !room.ctrl.signal.aborted && !ok) end("network"); });
      });
    },
    send(c) { if (room && state.kind === "ready") void sendRemote({ params: { code: room.code }, body: { key: room.key, message: c } }); },
    stop() { generation += 1; room?.ctrl.abort(); room?.release(); room = null; },
    subscribe(l) { listeners.add(l); return () => { listeners.delete(l); }; },
    getSnapshot: () => state,
  };
}
