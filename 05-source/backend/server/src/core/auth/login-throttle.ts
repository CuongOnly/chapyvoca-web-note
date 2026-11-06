/**
 * @file 05-source/backend/server/src/core/auth/login-throttle.ts
 * @purpose Khoá tạm theo TÀI KHOẢN (email chuẩn hoá) khi đăng nhập sai liên tiếp: từ lần sai thứ 5 chờ 1, 2, 4… phút (trần 60); bộ nhớ có giới hạn số khoá
 * @exports LoginThrottle, createLoginThrottle
 * @reuses -
 * @standards SEC-21, ALG (exponential back-off), spec accounts "Brute-force protection"
 * @change openspec/changes/server-auth
 */

/** Bộ đếm sai theo tài khoản (một tiến trình; nhiều máy chủ → chuyển sang bảng CSDL). */
export interface LoginThrottle {
  /** Đang bị khoá tới thời điểm này? */
  isLocked(email: string, now: number): boolean;
  /** Ghi một lần sai. */
  fail(email: string, now: number): void;
  /** Đăng nhập đúng: xoá bộ đếm. */
  succeed(email: string): void;
}

const FREE_FAILS = 4;
const MINUTE_MS = 60_000;
const MAX_LOCK_MINUTES = 60;
const MAX_LOCK_MS = MAX_LOCK_MINUTES * MINUTE_MS;
const BACKOFF_BASE = 2;
const MAX_KEYS = 10_000;

/** Bỏ một khoá cũ nhất KHÔNG đang bị khoá (khoá đang hiệu lực không bao giờ bị đẩy ra). */
function evictOne(state: Map<string, { fails: number; until: number }>, now: number): void {
  for (const [k, v] of state) if (v.until <= now) { state.delete(k); return; }
}

/** Tạo bộ đếm. */
export function createLoginThrottle(): LoginThrottle {
  const state = new Map<string, { fails: number; until: number }>();
  const key = (email: string): string => email.trim().toLowerCase();
  return {
    isLocked: (email, now) => (state.get(key(email))?.until ?? 0) > now,
    fail(email, now) {
      const k = key(email);
      const s = state.get(k) ?? { fails: 0, until: 0 };
      s.fails += 1;
      if (s.fails > FREE_FAILS) s.until = now + Math.min(MAX_LOCK_MS, MINUTE_MS * BACKOFF_BASE ** (s.fails - FREE_FAILS - 1));
      state.delete(k);
      state.set(k, s); // mới nhất ở cuối; quá giới hạn thì bỏ khoá cũ nhất
      if (state.size > MAX_KEYS) evictOne(state, now);
    },
    succeed: (email) => { state.delete(key(email)); },
  };
}
