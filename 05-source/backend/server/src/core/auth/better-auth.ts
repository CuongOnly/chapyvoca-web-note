/**
 * @file 05-source/backend/server/src/core/auth/better-auth.ts
 * @purpose Cấu hình Better Auth: email + mật khẩu (Argon2id, không tự đăng ký), TOTP bắt buộc cho giáo viên (twoFactor), đăng ký/đăng nhập/liên kết Google cho học viên (vai trò learner; phiên + liên kết Google của tài khoản đặc quyền bị chặn bởi social-guard, token OAuth mã hoá — ADR-0017), cookie httpOnly SameSite=Lax (Secure ở production), giới hạn tần suất của thư viện
 * @exports AuthOptions, ChapyAuth, createAuth
 * @reuses better-auth, core/auth/password-hash, core/auth/social-guard, core/auth/session-log
 * @standards SEC-12, SEC-13 (SameSite=Lax + kiểm Origin), SEC-15 (phiên do thư viện quản lý), SEC-21, ADR-0005, ADR-0017
 * @change openspec/changes/add-google-account-linking
 */
import { betterAuth, type BetterAuthOptions } from "better-auth";
import { twoFactor } from "better-auth/plugins";
import { hashPassword, verifyPassword } from "./password-hash";
import { sessionLogHooks, type SessionLog } from "./session-log";
import { guardAccountCreate, guardSessionCreate } from "./social-guard";

/** Đầu vào: pool kiểu pg trỏ vào schema auth (vai trò classplay_auth), bí mật, URL công khai, origin được phép. */
export interface AuthOptions {
  readonly pool: BetterAuthOptions["database"];
  readonly secret: string;
  readonly baseURL: string;
  readonly origins: readonly string[];
  readonly production: boolean;
  /** Bộ giới hạn riêng của Better Auth (mặc định bật; test tắt để không phải chờ cửa sổ 10 giây — nhóm "login" của Fastify vẫn áp dụng). */
  readonly libraryRateLimit?: boolean;
  /** Khoá Google OAuth (null/thiếu = tắt đăng nhập Google). */
  readonly google?: { readonly clientId: string; readonly clientSecret: string } | null;
  /** Nhật ký phiên cho quản trị (không có = không ghi). */
  readonly sessionLog?: SessionLog;
}

const SESSION_DAYS = 7;
const DAY_S = 86_400;
const MIN_PASSWORD = 12;
const AUTH_WINDOW_S = 60;
const AUTH_MAX = 20;

/** Hook CSDL: chặn phiên/tài khoản Google của vai trò đặc quyền + nhật ký phiên. */
function hooksOf(o: AuthOptions) {
  const log = sessionLogHooks(o.sessionLog);
  return {
    session: {
      create: { before: async (session: { readonly userId: string }, ctx: Parameters<typeof guardSessionCreate>[1]) => guardSessionCreate(session, ctx), ...(log.after ? { after: log.after } : {}) },
      ...(log.deleted ? { delete: { after: log.deleted } } : {}),
    },
    account: { create: { before: async (account: { readonly userId: string; readonly providerId: string }, ctx: Parameters<typeof guardAccountCreate>[1]) => guardAccountCreate(account, ctx) } },
  };
}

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
        role: { type: "string", required: false, input: false, defaultValue: "learner" }, // đăng ký Google = học viên; giáo viên/quản trị luôn tạo với vai trò ghi rõ
      },
    },
    socialProviders: o.google ? { google: { clientId: o.google.clientId, clientSecret: o.google.clientSecret, prompt: "select_account" } } : {},
    // Liên kết Google cho HỌC VIÊN chỉ khi Google xác nhận email (KHÔNG trustedProviders — tránh chiếm tài khoản bằng email chưa xác minh, review bảo mật add-google-sign-in);
    // giáo viên/quản trị vẫn bị chặn ở guardAccountCreate + guardSessionCreate
    account: { accountLinking: { enabled: true, allowDifferentEmails: false }, encryptOAuthTokens: true },
    databaseHooks: hooksOf(o),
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
