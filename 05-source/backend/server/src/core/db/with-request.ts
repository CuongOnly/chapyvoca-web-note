/**
 * @file 05-source/backend/server/src/core/db/with-request.ts
 * @purpose BEGIN → api.begin_request(school, user) → fn(tx) → COMMIT/ROLLBACK; từ chối chạy khi thiếu trường hoặc người dùng
 * @exports RequestContext, Tx, withRequest, withAdminRequest, withLearnerRequest, withPublicRequest, withBillingService, isRequestContext
 * @reuses core/db/pool (PoolLike)
 * @standards SQL-03, SEC-04 (ngữ cảnh trường mỗi yêu cầu), SEC-22, rule 12 (begin_request đầu tiên)
 * @change openspec/changes/db-data-layer
 */
import type { PoolLike, Queryable } from "./pool";

/** Ai đang yêu cầu: trường + id người dùng của Better Auth (đã xác thực). */
export interface RequestContext { readonly schoolId: string; readonly userId: string }

declare const TX: unique symbol;
/** Giao dịch đã gắn ngữ cảnh — chỉ withRequest tạo ra, chỉ db.ts nhận. */
export interface Tx extends Queryable { readonly [TX]: true }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_USER_ID = 64;

/** Ngữ cảnh hợp lệ: school là UUID, user 1–64 ký tự. */
export function isRequestContext(ctx: Partial<RequestContext> | null | undefined): ctx is RequestContext {
  return typeof ctx?.schoolId === "string" && UUID.test(ctx.schoolId)
    && typeof ctx.userId === "string" && ctx.userId.length > 0 && ctx.userId.length <= MAX_USER_ID;
}

/** BEGIN → câu mở ngữ cảnh → fn(tx) → COMMIT; lỗi → ROLLBACK và ném lại. */
async function inTransaction<T>(pool: PoolLike, begin: string, args: readonly unknown[], fn: (tx: Tx) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  let broken = false;
  try {
    await client.query("begin");
    await client.query(begin, args);
    // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- gắn nhãn Tx cho kết nối đã có ngữ cảnh
    const result = await fn(client as unknown as Tx);
    await client.query("commit");
    return result;
  } catch (e) {
    try { await client.query("rollback"); } catch { broken = true; }
    throw e;
  } finally {
    client.release(broken);
  }
}

/** Chạy fn trong MỘT giao dịch đã gọi api.begin_request; lỗi → ROLLBACK và ném lại. */
export async function withRequest<T>(pool: PoolLike, ctx: RequestContext, fn: (tx: Tx) => Promise<T>): Promise<T> {
  if (!isRequestContext(ctx)) throw new Error("withRequest: missing school or user"); // lỗi lập trình, không phải lỗi người dùng
  return inTransaction(pool, "select api.begin_request($1::uuid, $2::text)", [ctx.schoolId, ctx.userId], fn);
}

/** Chạy fn trong giao dịch đã gọi api.begin_admin_request(user) — CSDL tự kiểm vai trò platform_admin. */
export async function withAdminRequest<T>(pool: PoolLike, userId: string, fn: (tx: Tx) => Promise<T>): Promise<T> {
  return inTransaction(pool, "select api.begin_admin_request($1::text)", [userId], fn);
}

/** Chạy fn trong giao dịch của học viên (api.begin_learner_request: không trường; CSDL tự kiểm vai trò learner). */
export async function withLearnerRequest<T>(pool: PoolLike, userId: string, fn: (tx: Tx) => Promise<T>): Promise<T> {
  return inTransaction(pool, "select api.begin_learner_request($1::text)", [userId], fn);
}

/** Chạy fn trong giao dịch của dịch vụ thanh toán (api.begin_service_request('billing')) — CHỈ gọi sau khi đã kiểm khoá webhook SePay. */
export async function withBillingService<T>(pool: PoolLike, fn: (tx: Tx) => Promise<T>): Promise<T> {
  return inTransaction(pool, "select api.begin_service_request('billing')", [], fn);
}

/** Chạy fn trong giao dịch công khai (api.begin_public_request: không trường, không người dùng). */
export async function withPublicRequest<T>(pool: PoolLike, fn: (tx: Tx) => Promise<T>): Promise<T> {
  return inTransaction(pool, "select api.begin_public_request()", [], fn);
}
