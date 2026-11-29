/**
 * @file 05-source/backend/server/src/core/auth/auth-routes.ts
 * @purpose Gắn Better Auth vào /api/auth/*: cổng MFA (phiên chưa bật TOTP chỉ được ghi danh — kèm mã quản trị cấp — hoặc đăng xuất), khoá theo tài khoản, IP lấy từ Fastify (không tin header client), lọc token/trường nội bộ khỏi thân JSON, đổi mật khẩu thu hồi phiên khác, không "tin thiết bị"
 * @exports AuthRouteOptions, authRoutes
 * @reuses fastify-plugin, core/auth/{better-auth,web-headers,auth-response,enrollment,login-throttle}, core/security/rate-limit, core/http/error-body
 * @standards SEC-12, SEC-13, SEC-15, SEC-21, spec accounts (MFA, brute-force, token never in page storage, password change signs out)
 * @change openspec/changes/server-auth
 */
import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import fp from "fastify-plugin";
import { errorBody } from "../http/error-body";
import { RATE_LIMITS } from "../security/rate-limit";
import { sanitizeAuthBody } from "./auth-response";
import type { ChapyAuth } from "./better-auth";
import { clearEnrollmentCode, verifyEnrollmentCode } from "./enrollment";
import { createLoginThrottle, type LoginThrottle } from "./login-throttle";
import { toWebHeaders } from "./web-headers";

/** Tuỳ chọn plugin. */
export interface AuthRouteOptions { readonly auth: ChapyAuth; readonly baseURL: string; readonly now?: () => number }

const PREFIX = "/api/auth";
const PRE_MFA: ReadonlySet<string> = new Set(["/two-factor/enable", "/two-factor/verify-totp", "/get-session", "/sign-out"]);
/** Học viên (Google, không TOTP) chỉ dùng được các đường này (ADR-0017). */
const LEARNER_PATHS: ReadonlySet<string> = new Set(["/sign-out", "/sign-in/social", "/callback/google"]); // không /get-session: giao diện dùng /api/learner/profile (không trả email)
const FORWARDING = ["x-forwarded-for", "x-real-ip", "forwarded", "cf-connecting-ip", "true-client-ip", "x-client-ip"];
const LOCKED = { status: 401, body: JSON.stringify({ message: "Invalid email or password", code: "INVALID_EMAIL_OR_PASSWORD" }) };
const UNAUTHORIZED = 401;
const FORBIDDEN = 403;
const OK = 200;
const NOT_FOUND = 404;
const METHOD_NOT_ALLOWED = 405;
const HEAD_OK = "/ok"; // chỉ máy theo dõi uptime được HEAD (giữ hạn mức gọi của các đường khác như cũ)

type Body = Record<string, unknown>;
const bodyOf = (req: FastifyRequest): Body => (typeof req.body === "object" && req.body !== null ? { ...req.body } : {});

/** Thân gửi đi: bỏ trustDevice + enrollmentCode; đổi mật khẩu luôn revokeOtherSessions. */
function outgoingBody(path: string, body: Body): string {
  const rest = Object.fromEntries(Object.entries(body).filter(([k]) => k !== "trustDevice" && k !== "enrollmentCode"));
  return JSON.stringify(path === "/change-password" ? { ...rest, revokeOtherSessions: true } : rest);
}

/** Header gửi đi: bỏ header chuyển tiếp do client gửi, đặt IP thật theo Fastify (TRUST_PROXY). */
function outgoingHeaders(req: FastifyRequest): Headers {
  const h = toWebHeaders(req.headers);
  for (const k of FORWARDING) h.delete(k);
  h.set("x-forwarded-for", req.ip);
  return h;
}

/** Gọi Better Auth. */
async function call(o: AuthRouteOptions, req: FastifyRequest, path: string, body: Body): Promise<Response> {
  const method = req.method === "HEAD" ? "GET" : req.method; // HEAD (máy theo dõi uptime): Better Auth chỉ có GET; Fastify tự bỏ thân khi trả HEAD — trước đây gắn thân vào HEAD → Request ném lỗi → 500
  const init: RequestInit = { method, headers: outgoingHeaders(req), ...(method === "GET" ? {} : { body: outgoingBody(path, body) }) };
  return o.auth.handler(new Request(new URL(req.url, o.baseURL), init));
}

/** Gửi phản hồi của Better Auth về client (đã lọc). */
async function relay(res: Response, reply: FastifyReply): Promise<FastifyReply> {
  reply.code(res.status);
  for (const c of res.headers.getSetCookie()) void reply.header("set-cookie", c);
  const type = res.headers.get("content-type");
  if (type) void reply.header("content-type", type);
  const location = res.headers.get("location"); // chuyển hướng OAuth (Google → /ca-nhan): Better Auth đã kiểm theo trustedOrigins
  if (location) void reply.header("location", location);
  return reply.send(sanitizeAuthBody(await res.text(), type));
}

/** Cổng MFA cho mọi đường dẫn ngoài sign-in; trả mã lỗi hoặc null (cho qua) kèm id người dùng. */
async function mfaGate(o: AuthRouteOptions, req: FastifyRequest, path: string, body: Body): Promise<{ readonly deny: number | null; readonly userId: string | null }> {
  const s = await o.auth.api.getSession({ headers: toWebHeaders(req.headers) });
  if (!s) return { deny: null, userId: null };
  if (Reflect.get(s.user, "role") === "learner") return { deny: LEARNER_PATHS.has(path) ? null : FORBIDDEN, userId: s.user.id };
  const enrolling = path === "/two-factor/enable";
  if (s.user.twoFactorEnabled !== true && !PRE_MFA.has(path)) return { deny: UNAUTHORIZED, userId: s.user.id };
  if (!enrolling) return { deny: null, userId: s.user.id };
  const code = typeof body["enrollmentCode"] === "string" ? body["enrollmentCode"] : "";
  const ok = await verifyEnrollmentCode(o.auth, s.user.id, code, (o.now ?? Date.now)());
  return { deny: ok ? null : FORBIDDEN, userId: s.user.id };
}

/** Đăng nhập bằng email: khoá theo tài khoản trước khi gọi thư viện, cập nhật bộ đếm sau. */
async function signIn(o: AuthRouteOptions, t: LoginThrottle, req: FastifyRequest, reply: FastifyReply): Promise<FastifyReply> {
  const body = bodyOf(req);
  const email = typeof body["email"] === "string" ? body["email"] : "";
  const now = (o.now ?? Date.now)();
  if (t.isLocked(email, now)) return reply.code(LOCKED.status).header("content-type", "application/json").send(LOCKED.body);
  const res = await call(o, req, "/sign-in/email", body);
  if (res.status === UNAUTHORIZED) t.fail(email, now); else if (res.status === OK) t.succeed(email);
  return relay(res, reply);
}

/** Mọi đường dẫn còn lại. */
async function other(o: AuthRouteOptions, req: FastifyRequest, reply: FastifyReply): Promise<FastifyReply> {
  const raw = req.url.split("?")[0] ?? "";
  if (new URL(req.url, o.baseURL).pathname !== raw) return reply.code(NOT_FOUND).send(errorBody("error.notFound", req.id)); // chặn ../ và %2e: đường dẫn phải đã chuẩn hoá
  const path = raw.slice(PREFIX.length);
  if (req.method === "HEAD" && path !== HEAD_OK) return reply.code(METHOD_NOT_ALLOWED).send();
  const body = bodyOf(req);
  const gate = await mfaGate(o, req, path, body);
  if (gate.deny !== null) return reply.code(gate.deny).send(errorBody("error.auth.required", req.id));
  const res = await call(o, req, path, body);
  if (path === "/two-factor/enable" && res.status === OK && gate.userId) await clearEnrollmentCode(o.auth, gate.userId);
  return relay(res, reply);
}

/** Plugin: các route /api/auth/*. */
export const authRoutes = fp((app: FastifyInstance, o: AuthRouteOptions, done: () => void) => {
  const throttle = createLoginThrottle();
  app.route({ method: "POST", url: PREFIX + "/sign-in/email", config: { rateLimit: RATE_LIMITS.login }, handler: (req, reply) => signIn(o, throttle, req, reply) });
  for (const [url, rateLimit] of [[PREFIX + "/sign-in/*", RATE_LIMITS.login], [PREFIX + "/two-factor/*", RATE_LIMITS.login], [PREFIX + "/*", RATE_LIMITS.default]] as const) {
    app.route({ method: ["GET", "POST"], url, config: { rateLimit }, handler: (req, reply) => other(o, req, reply) });
  }
  done();
}, { name: "auth-routes" });
