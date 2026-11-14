/**
 * @file 05-source/backend/server/src/core/auth/auth-plugin.ts
 * @purpose Gắn request.user (id, schoolId, role) từ một AuthResolver (Better Auth cắm vào ở server-auth); không resolver = không ai đăng nhập (đóng mặc định)
 * @exports AuthUser, AuthResolver, denyAll, authPlugin
 * @reuses fastify-plugin
 * @standards SEC-12, SEC-15 (không tự viết phiên; chỉ thư viện auth), SEC-04
 * @change openspec/changes/server-core
 */
import type { FastifyInstance, FastifyRequest } from "fastify";
import fp from "fastify-plugin";

/** Người dùng đã xác thực. */
export interface AuthUser {
  readonly id: string;
  readonly schoolId: string;
  readonly role: "learner" | "teacher" | "school_admin" | "platform_admin";
  /** Tên hiển thị của tài khoản (chỉ đặt cho học viên — để điền sẵn đăng ký phụ). */
  readonly name?: string;
  /** Ảnh đại diện Google đã lọc miền *.googleusercontent.com (chỉ đặt cho học viên). */
  readonly image?: string | null;
  /** Id phiên Better Auth (KHÔNG phải token) — nhật ký phiên / còn hoạt động. */
  readonly sessionId?: string;
}

/** Đọc phiên từ yêu cầu (cookie do thư viện auth quản lý); null = chưa đăng nhập. */
export type AuthResolver = (req: FastifyRequest) => Promise<AuthUser | null>;

/** Resolver đóng mặc định: không ai đăng nhập (trước khi server-auth cắm Better Auth). */
export const denyAll: AuthResolver = () => Promise.resolve(null);

declare module "fastify" {
  interface FastifyRequest { user: AuthUser | null }
}

/** Plugin: mỗi yêu cầu gọi resolver một lần, lỗi resolver = chưa đăng nhập. */
export const authPlugin = fp((app: FastifyInstance, opts: { readonly resolve: AuthResolver }, done: () => void) => {
  app.decorateRequest("user", null);
  app.addHook("onRequest", async (req) => {
    let user: AuthUser | null = null;
    try { user = await opts.resolve(req); } catch (e) { req.log.warn({ err: e }, "auth resolver failed"); }
    Reflect.set(req, "user", user); // gắn kết quả vào decorator đã khai báo
  });
  done();
}, { name: "auth" });
