/**
 * @file 05-source/frontend/app-classroom/src/app/presence.ts
 * @purpose Báo "còn hoạt động" cho quản trị đếm người trực tuyến: học viên đã đăng nhập, chỉ khi tab đang hiển thị — gửi ngay khi bật, mỗi 2 phút và khi quay lại tab; lỗi mạng bỏ qua; không gửi gì ngoài cookie phiên
 * @exports startPresence
 * @reuses @classplay/api-client (nạp lười: sessionHeartbeat)
 * @standards rule 5 (chỉ trang công khai, chỉ khi đã đăng nhập), SEC-01 (không S1), PERFORMANCE (một bộ hẹn giờ, dừng khi tab ẩn)
 * @change openspec/changes/add-admin-activity
 */
const BEAT_MS = 120_000;
const api = () => import("@classplay/api-client");
let started = false;

/** Gửi một nhịp khi tab đang hiển thị. */
function beat(): void {
  if (document.visibilityState !== "visible") return;
  void api().then((m) => m.sessionHeartbeat()).catch(() => undefined);
}

/** Bật nhịp báo hoạt động (gọi một lần sau khi biết là học viên). */
export function startPresence(): void {
  if (started || typeof document === "undefined") return;
  started = true;
  beat();
  setInterval(beat, BEAT_MS);
  document.addEventListener("visibilitychange", beat);
}
