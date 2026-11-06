/**
 * @file 05-source/backend/server/src/core/auth/better-auth.ts
 * @purpose Cấu hình Better Auth: email + mật khẩu (Argon2id, không tự đăng ký), TOTP bắt buộc cho giáo viên (twoFactor), cookie httpOnly SameSite=Lax (Secure ở production), giới hạn tần suất của thư viện
 * @exports AuthOptions, ChapyAuth, createAuth
 * @reuses better-auth, core/auth/password-hash
 * @standards SEC-12, SEC-13 (SameSite=Lax + kiểm Origin), SEC-15 (phiên do thư viện quản lý), SEC-21, ADR-0005
 * @change openspec/changes/server-auth
 */
import { betterAuth, type BetterAuthOptions } from "better-auth";
import { twoFactor } from "better-auth/plugins";
import { hashPassword, verifyPassword } from "./password-hash";

/** Đầu vào: pool kiểu pg trỏ vào schema auth (vai trò classplay_auth), bí mật, URL công khai, origin được phép. */
export interface AuthOptions {
  readonly pool: BetterAuthOptions["database"];
  readonly secret: string;
  readonly baseURL: string;
  readonly origins: readonly string[];
  readonly production: boolean;
  /** Bộ giới hạn riêng của Better Auth (mặc định bật; test tắt để không phải chờ cửa sổ 10 giây — nhóm "login" của Fastify vẫn áp dụng). */
  readonly libraryRateLimit?: boolean;
}

const SESSION_DAYS = 7;
const DAY_S = 86_400;
const MIN_PASSWORD = 12;
const AUTH_WINDOW_S = 60;
const AUTH_MAX = 20;

/** Tạo instance Better Auth của ChapyVoca. */
export function createAuth(o: AuthOptions) {
  return betterAuth({
    appName: "ChapyVoca",
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- kiểu database của Better Auth đi qua kysely (không phải phụ thuộc trực tiếp), ESLint không phân giải được; tsc đã kiểm
    database: o.pool,
    secret: o.secret,
    baseURL: o.baseURL,
    basePath: "/api/auth",
    trustedOrigins: [...o.origins],
    emailAndPassword: {
      enabled: true,
      disableSignUp: true, // tài khoản giáo viên do quản trị tạo (console), không tự đăng ký
      minPasswordLength: MIN_PASSWORD,
      password: { hash: hashPassword, verify: verifyPassword },
      revokeSessionsOnPasswordReset: true,
    },
    session: { expiresIn: SESSION_DAYS * DAY_S, updateAge: DAY_S },
    user: {
      additionalFields: {
        schoolId: { type: "string", required: false, input: false },
        role: { type: "string", required: false, input: false, defaultValue: "teacher" },
      },
    },
    plugins: [twoFactor({ issuer: "ChapyVoca" })],
    rateLimit: { enabled: o.libraryRateLimit ?? true, window: AUTH_WINDOW_S, max: AUTH_MAX, storage: "memory" },
    advanced: {
      cookiePrefix: "chapy",
      useSecureCookies: o.production,
      ipAddress: { ipAddressHeaders: ["x-forwarded-for"] }, // auth-routes đặt header này = req.ip của Fastify (đã bỏ bản client gửi)
      defaultCookieAttributes: { httpOnly: true, sameSite: "lax", secure: o.production },
    },
    telemetry: { enabled: false },
  });
}

/** Instance Better Auth. */
export type ChapyAuth = ReturnType<typeof createAuth>;
