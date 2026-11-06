/**
 * @file 05-source/backend/server/src/core/db/with-request.ts
 * @purpose BEGIN → api.begin_request(school, user) → fn(tx) → COMMIT/ROLLBACK; từ chối chạy khi thiếu trường hoặc người dùng
 * @exports RequestContext, Tx, withRequest, isRequestContext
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

/** Chạy fn trong MỘT giao dịch đã gọi api.begin_request; lỗi → ROLLBACK và ném lại. */
export async function withRequest<T>(pool: PoolLike, ctx: RequestContext, fn: (tx: Tx) => Promise<T>): Promise<T> {
  if (!isRequestContext(ctx)) throw new Error("withRequest: missing school or user"); // lỗi lập trình, không phải lỗi người dùng
  const client = await pool.connect();
  let broken = false;
  try {
    await client.query("begin");
    await client.query("select api.begin_request($1::uuid, $2::text)", [ctx.schoolId, ctx.userId]);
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
