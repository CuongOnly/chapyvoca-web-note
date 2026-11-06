/**
 * @file 05-source/frontend/api-client/src/endpoints/remote/remote-events.ts
 * @purpose Nghe luồng SSE của phòng remote bằng fetch (gửi được khoá trong header x-remote-key — EventSource không làm được), tách khung "event/data", dừng bằng AbortSignal
 * @exports RemoteStreamEvent, openRemoteEvents
 * @reuses -
 * @standards SEC-01 (khoá không trong URL), rule 4 (dừng bằng signal), MOB-08 (fetch streaming: Chromium/Zalo, iOS 16.4+)
 * @change openspec/changes/phone-remote
 */

/** Một sự kiện nhận được. */
export interface RemoteStreamEvent { readonly type: string; readonly data: unknown }

const SEP = "\n\n";
const EVENT = /^event: (.+)$/m;
const DATA = /^data: (.+)$/m;

/** Tách một khối SSE thành sự kiện (dòng chú thích ": ping" → null). */
function parse(block: string): RemoteStreamEvent | null {
  const type = EVENT.exec(block)?.[1];
  if (!type) return null;
  const raw = DATA.exec(block)?.[1];
  try { return { type, data: raw ? JSON.parse(raw) : null }; } catch { return null; }
}

/** Tách mọi khối hoàn chỉnh trong bộ đệm; trả phần còn dở. */
function drain(buf: string, onEvent: (e: RemoteStreamEvent) => void): string {
  let rest = buf;
  for (let at = rest.indexOf(SEP); at >= 0; at = rest.indexOf(SEP)) {
    const e = parse(rest.slice(0, at));
    rest = rest.slice(at + SEP.length);
    if (e) onEvent(e);
  }
  return rest;
}

/** Mở luồng; trả true khi luồng kết thúc bình thường, false khi không mở được. */
export async function openRemoteEvents(code: string, key: string, onEvent: (e: RemoteStreamEvent) => void, signal: AbortSignal): Promise<boolean> {
  let res: Response;
  try { res = await fetch("/api/remote/rooms/" + encodeURIComponent(code) + "/events", { headers: { "x-remote-key": key }, signal }); } catch { return false; }
  if (!res.ok || !res.body) return false;
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buf = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) return true;
      buf = drain(buf + value, onEvent);
    }
  } catch { return !signal.aborted ? false : true; }
}
