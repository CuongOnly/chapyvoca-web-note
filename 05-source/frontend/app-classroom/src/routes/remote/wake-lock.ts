/**
 * @file 05-source/frontend/app-classroom/src/routes/remote/wake-lock.ts
 * @purpose Giữ màn hình điện thoại sáng trong tiết (Screen Wake Lock), xin lại khi quay về tab (trình duyệt tự nhả khi ẩn); không có API → false để báo người dùng
 * @exports keepAwake
 * @reuses -
 * @standards MOB-09, rule 4 (hàm trả về dọn listener + nhả khoá)
 * @change openspec/changes/phone-remote
 */

/** Bật giữ sáng; trả { supported, release }. */
export async function keepAwake(): Promise<{ readonly supported: boolean; readonly release: () => void }> {
  if (!("wakeLock" in navigator)) return { supported: false, release: () => undefined };
  const held: { lock: WakeLockSentinel | null; released: boolean } = { lock: null, released: false }; // gán lại khi xin lại
  const take = async (): Promise<void> => {
    try {
      const lock = await navigator.wakeLock.request("screen");
      if (held.released) void lock.release(); else held.lock = lock; // nhả rồi mới được cấp → nhả ngay
    } catch { held.lock = null; }
  };
  const onVisible = (): void => { if (document.visibilityState === "visible") void take(); };
  await take();
  document.addEventListener("visibilitychange", onVisible);
  return { supported: held.lock !== null, release: () => { held.released = true; document.removeEventListener("visibilitychange", onVisible); void held.lock?.release(); held.lock = null; } };
}
