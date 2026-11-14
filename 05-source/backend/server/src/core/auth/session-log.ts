/**
 * @file 05-source/backend/server/src/core/auth/session-log.ts
 * @purpose Nhật ký phiên cho quản trị: hook Better Auth gọi start (sau khi tạo phiên) / end (sau khi xoá phiên: đăng xuất hoặc hết hạn) → api.session_log_start / _end trong giao dịch công khai (CSDL tự kiểm phiên có thật); cách đăng nhập suy từ đường dẫn; bỏ phiên tạm của bước mật khẩu khi tài khoản còn phải nhập TOTP; lỗi ghi nhật ký KHÔNG bao giờ làm hỏng đăng nhập
 * @exports SessionLog, sessionLogger, methodOf, sessionLogHooks
 * @reuses core/db/{with-request,call-function,pool}
 * @standards SEC-01 (không IP/email/token), SEC-12 (chỉ hook của thư viện), ADR-0006, ADR-0017
 * @change openspec/changes/add-admin-activity
 */
import { z } from "zod";
import { callFunction } from "../db/call-function";
import type { PoolLike } from "../db/pool";
import { withPublicRequest } from "../db/with-request";

/** Ghi bắt đầu / kết thúc phiên. */
export interface SessionLog {
  start(sessionId: string, userId: string, method: "google" | "password" | "other"): Promise<void>;
  end(sessionId: string, reason: "signout" | "expired"): Promise<void>;
}

/** Cách đăng nhập theo đường dẫn Better Auth đã tạo phiên. */
export function methodOf(path: string | undefined): "google" | "password" | "other" {
  if (!path) return "other";
  if (path.startsWith("/callback") || path === "/sign-in/social") return "google";
  return path === "/sign-in/email" || path.startsWith("/two-factor") ? "password" : "other";
}

/** Bộ ghi dùng pool của ứng dụng (lỗi bị nuốt — đăng nhập vẫn chạy). */
export function sessionLogger(pool: PoolLike): SessionLog {
  const run = (sql: "select api.session_log_start($1, $2, $3) as v" | "select api.session_log_end($1, $2) as v", args: readonly unknown[]): Promise<void> =>
    withPublicRequest(pool, (tx) => callFunction(tx, sql, args, z.unknown())).then(() => undefined, () => undefined);
  return {
    start: (sessionId, userId, method) => run("select api.session_log_start($1, $2, $3) as v", [sessionId, userId, method]),
    end: (sessionId, reason) => run("select api.session_log_end($1, $2) as v", [sessionId, reason]),
  };
}

interface HookCtx { readonly path?: string; readonly context?: { readonly internalAdapter?: { findUserById(id: string): Promise<unknown> } } }
interface HookSession { readonly id: string; readonly userId: string; readonly expiresAt?: Date | string }

/** Phiên của bước mật khẩu là phiên thật (tài khoản không cần TOTP)? Phiên tạm trước TOTP bị thư viện xoá ngay → không ghi; không đọc được người dùng → không ghi (đóng an toàn, không làm hỏng đăng nhập). */
async function finalPasswordSession(userId: string, ctx: HookCtx | null | undefined): Promise<boolean> {
  try {
    const user = await ctx?.context?.internalAdapter?.findUserById(userId);
    return typeof user === "object" && user !== null && Reflect.get(user, "twoFactorEnabled") !== true;
  } catch {
    return false;
  }
}

/** Phiên bị xoá vì hết hạn (thư viện dọn) hay vì đăng xuất. */
function endReason(session: HookSession): "signout" | "expired" {
  const at = session.expiresAt === undefined ? Number.NaN : new Date(session.expiresAt).getTime();
  return Number.isFinite(at) && at <= Date.now() ? "expired" : "signout";
}

/** Hook create.after / delete.after cho bảng session (không gắn khi chưa có bộ ghi). */
export function sessionLogHooks(log: SessionLog | undefined) {
  if (!log) return {};
  return {
    after: async (session: HookSession, ctx: HookCtx | null | undefined): Promise<void> => {
      const path = ctx?.path;
      if (path === "/sign-in/email" && !(await finalPasswordSession(session.userId, ctx))) return;
      await log.start(session.id, session.userId, methodOf(path));
    },
    deleted: async (session: HookSession): Promise<void> => { await log.end(session.id, endReason(session)); },
  };
}
