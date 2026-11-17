/**
 * @file 05-source/backend/server/src/core/http/route-from-contract.ts
 * @purpose Dựng route Fastify từ hợp đồng dùng chung: kiểm params/query/body bằng Zod (sai → 400), đòi đăng nhập theo contract.auth, kiểm phản hồi
 * @exports RouteInput, RouteDef, teacherRoute, adminRoute, learnerRoute, publicRoute, publicUserRoute, routeFromContract
 * @reuses core/auth/require-teacher, core/http/serialize-response, core/http/error-body, core/http/revalidate
 * @standards SEC-01, SEC-04, TS-03 (dữ liệu vào luôn qua Zod)
 * @change openspec/changes/server-core
 */
import type { ApiContract } from "@classplay/schemas";
import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import type { z } from "zod";
import type { AppDeps } from "../app/app-deps";
import type { AuthUser } from "../auth/auth-plugin";
import { requireAdmin } from "../auth/require-admin";
import { requireLearner } from "../auth/require-learner";
import { requireTeacher } from "../auth/require-teacher";
import { RATE_LIMITS } from "../security/rate-limit";
import { errorBody } from "./error-body";
import { sendRevalidated } from "./revalidate";
import { serializeResponse } from "./serialize-response";

/** Dữ liệu vào đã kiểm của một route. */
export interface RouteInput<C extends ApiContract> {
  readonly params: z.output<C["params"]>;
  readonly query: z.output<C["query"]>;
  readonly body: z.output<C["body"]>;
  /** IP thật của client (sau trustProxy) — chỉ để giới hạn tài nguyên, không log. */
  readonly client: string;
}

type Reply<C extends ApiContract> = Promise<z.input<C["response"]>>;

/** Một route: hợp đồng + hàm xử lý (user luôn có với route giáo viên). */
export interface RouteDef {
  readonly contract: ApiContract;
  readonly run: (input: RouteInput<ApiContract>, deps: AppDeps, user: AuthUser | null) => Promise<unknown>;
}

/** Route cần giáo viên đăng nhập. */
export function teacherRoute<C extends ApiContract>(contract: C, run: (input: RouteInput<C>, deps: AppDeps, user: AuthUser) => Reply<C>): RouteDef {
  // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- input đã kiểm bằng chính contract này trong routeFromContract
  const typed = run as unknown as (input: RouteInput<ApiContract>, deps: AppDeps, user: AuthUser) => Promise<unknown>;
  return { contract, run: (input, deps, user) => { if (!user) throw new Error("teacherRoute without user"); return typed(input, deps, user); } };
}

/** Route chỉ cho platform_admin (giống teacherRoute; preHandler requireAdmin). */
export const adminRoute = teacherRoute;

/** Route của học viên (cần phiên Google học viên). */
export const learnerRoute = teacherRoute;

/** Route công khai (không cần đăng nhập). */
export function publicRoute<C extends ApiContract>(contract: C, run: (input: RouteInput<C>, deps: AppDeps) => Reply<C>): RouteDef {
  // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- như trên
  const typed = run as unknown as (input: RouteInput<ApiContract>, deps: AppDeps) => Promise<unknown>;
  return { contract, run: (input, deps) => typed(input, deps) };
}

/** Route công khai nhưng biết người đang đăng nhập (nếu có) — ví dụ phục vụ đủ gói cho tài khoản đã mở khoá, bản xem trước cho khách. */
export function publicUserRoute<C extends ApiContract>(contract: C, run: (input: RouteInput<C>, deps: AppDeps, user: AuthUser | null) => Reply<C>): RouteDef {
  if (contract.auth !== "public") throw new Error(`publicUserRoute needs a public contract: ${contract.action}`);
  // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- như trên
  const typed = run as unknown as RouteDef["run"];
  return { contract, run: typed };
}

const BAD_REQUEST = 400;
type Guard = (req: FastifyRequest, reply: FastifyReply) => Promise<void>;
const PRE: ReadonlyMap<ApiContract["auth"], Guard> = new Map<ApiContract["auth"], Guard>([["teacher", requireTeacher], ["admin", requireAdmin], ["learner", requireLearner]]);

/** preHandler theo contract.auth (public → không có). */
function preHandlerOf(auth: ApiContract["auth"]): { preHandler?: Guard } {
  const g = PRE.get(auth);
  return g ? { preHandler: g } : {};
}

/** Kiểm dữ liệu vào; null = sai hình dạng. */
function parseInput(c: ApiContract, req: FastifyRequest): RouteInput<ApiContract> | null {
  const params = c.params.safeParse(req.params ?? {});
  const query = c.query.safeParse(req.query ?? {});
  const body = c.body.safeParse(c.method === "GET" ? {} : (req.body ?? {}));
  if (!params.success || !query.success || !body.success) return null;
  return { params: params.data, query: query.data, body: body.data, client: req.ip };
}

/** Gửi tệp đã kiểm bằng hợp đồng (tên tệp an toàn, tải về — không hiển thị trong trình duyệt). */
function sendFile(reply: FastifyReply, out: unknown): FastifyReply {
  if (typeof out !== "object" || out === null || !("body" in out) || !(out.body instanceof Uint8Array)) throw new Error("binary response without body");
  const name = "filename" in out && typeof out.filename === "string" ? out.filename : "download.bin";
  const type = "contentType" in out && typeof out.contentType === "string" ? out.contentType : "application/octet-stream";
  return reply.header("content-type", type).header("content-disposition", "attachment; filename=\"" + name + "\"").send(Buffer.from(out.body));
}

/** Đăng ký một route. */
export function routeFromContract(app: FastifyInstance, deps: AppDeps, def: RouteDef): void {
  const c = def.contract;
  if (c.revalidate && (c.auth !== "public" || c.method !== "GET")) throw new Error(`revalidate only for public GET: ${c.action}`); // dữ liệu đăng nhập luôn no-store
  app.route({
    method: c.method,
    url: c.path,
    config: { rateLimit: RATE_LIMITS[c.rate ?? "default"] },
    ...(c.bodyLimit === undefined ? {} : { bodyLimit: c.bodyLimit }),
    ...preHandlerOf(c.auth),
    handler: async (req: FastifyRequest, reply: FastifyReply) => {
      const input = parseInput(c, req);
      if (!input) return reply.code(BAD_REQUEST).send(errorBody("error.validation", req.id));
      const data = await def.run(input, deps, req.user);
      if (c.revalidate) return sendRevalidated(req, reply, { status: c.status, data, serialize: () => serializeResponse(c, data) });
      const out = serializeResponse(c, data);
      return c.binary ? sendFile(reply, out) : reply.code(c.status).send(out);
    },
  });
}
