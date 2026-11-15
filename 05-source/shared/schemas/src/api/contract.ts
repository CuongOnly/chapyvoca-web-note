/**
 * @file 05-source/shared/schemas/src/api/contract.ts
 * @purpose Hình dạng chung của MỘT hợp đồng HTTP (method, path, params, query, body, response .strict(), mã lỗi) + defineContract giữ nguyên kiểu
 * @exports ApiContract, HttpMethod, RateGroup, ErrorKey, ERROR_KEYS, none, eventPayloadSchema, defineContract
 * @reuses zod
 * @standards SEC-01 (response .strict(): trường lạ bị loại), TS-03, CC-12
 * @change openspec/changes/server-core
 */
import { z } from "zod";

/** Nhóm giới hạn tần suất (SEC-21). */
export type RateGroup = "login" | "reset" | "sync" | "board" | "ai" | "default";

/** Phương thức HTTP được dùng. */
export type HttpMethod = "GET" | "POST";

/** Khoá lỗi ổn định gửi cho trình duyệt (ERROR-CODES.md) — không bao giờ là thông điệp nội bộ. */
export const ERROR_KEYS = ["error.notFound", "error.points.positiveOnly", "error.events.appendOnly", "error.validation",
  "error.input.tooLarge", "error.auth.required", "error.rateLimited", "error.forbiddenOrigin", "error.forbidden", "error.setting.invalid", "error.file.invalid", "error.unavailable", "error.internal"] as const;

/** Một khoá lỗi. */
export type ErrorKey = (typeof ERROR_KEYS)[number];

/** Hợp đồng của một hành động. */
export interface ApiContract<P extends z.ZodType = z.ZodType, Q extends z.ZodType = z.ZodType, B extends z.ZodType = z.ZodType, R extends z.ZodType = z.ZodType> {
  readonly action: string;
  readonly method: HttpMethod;
  readonly path: string;
  readonly auth: "teacher" | "admin" | "learner" | "public";
  readonly status: 200 | 201;
  /** Nhóm giới hạn tần suất (mặc định "default"). */
  readonly rate?: RateGroup;
  /** Phản hồi là tệp tải về (response kiểm { filename, contentType, body: Uint8Array }), không phải JSON. */
  readonly binary?: true;
  /** Giới hạn thân yêu cầu riêng của route (byte); mặc định của server khi bỏ trống. */
  readonly bodyLimit?: number;
  /** GET công khai: gửi ETag + no-cache; trình duyệt hỏi lại, không đổi → 304 rỗng (danh sách lớn, ít đổi). */
  readonly revalidate?: true;
  readonly params: P;
  readonly query: Q;
  readonly body: B;
  readonly response: R;
}

const KEY = z.string().regex(/^[A-Za-z][A-Za-z0-9]{0,31}$/);
const SCALAR = z.union([z.string().max(200), z.number(), z.boolean(), z.null()]);
const MAX_KEYS = 16;

/** Payload sự kiện: ≤ 16 khoá tên đơn giản, giá trị vô hướng hoặc một tầng đối tượng vô hướng (SEC-01: không nhận/trả cấu trúc tuỳ ý). */
export const eventPayloadSchema = z.record(KEY, z.union([SCALAR, z.record(KEY, SCALAR)]))
  .refine((o) => Object.keys(o).length <= MAX_KEYS, "too many keys");

/** Đối tượng rỗng nghiêm ngặt (không params / query / body). */
export const none = z.object({}).strict();

/** Khai báo hợp đồng (chỉ để suy kiểu). */
export function defineContract<P extends z.ZodType, Q extends z.ZodType, B extends z.ZodType, R extends z.ZodType>(c: ApiContract<P, Q, B, R>): ApiContract<P, Q, B, R> {
  return c;
}
