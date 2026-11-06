/**
 * @file 05-source/backend/server/src/core/db/call-function.ts
 * @purpose Gọi MỘT hàm api.* bằng câu SQL hằng viết trong db.ts (chỉ dạng `select api.<tên>($1, …) as v`), tham số bind, kiểm kết quả bằng Zod
 * @exports ApiCall, callFunction
 * @reuses core/db/with-request (Tx)
 * @standards SQL-09 (không ghép chuỗi; tham số bind), SEC-22, TS-03
 * @change openspec/changes/db-data-layer
 */
import type { z } from "zod";
import type { Tx } from "./with-request";

/** Câu gọi hàm ghi, ví dụ "select api.create_class($1, $2) as v". */
export type ApiCall = `select api.${string}`;

const PREFIX = "select api.";
const TAIL = ") as v";
const NAME = /^[a-z][a-z0-9_]{0,62}$/;
const CAST = /^[a-z]{1,20}$/;

/** Tham số thứ i đúng dạng `$i` hoặc `$i::kiểu`. */
function isArg(a: string, i: number): boolean {
  const [p, cast, extra] = a.split("::");
  return p === "$" + String(i + 1) && extra === undefined && (cast === undefined || CAST.test(cast));
}

/** Câu gọi đúng dạng và các tham số là $1…$n theo thứ tự. */
function isCall(sql: string, n: number): boolean {
  if (!sql.startsWith(PREFIX) || !sql.endsWith(TAIL)) return false;
  const body = sql.slice(PREFIX.length, sql.length - TAIL.length);
  const open = body.indexOf("(");
  if (open < 0 || !NAME.test(body.slice(0, open))) return false;
  const inner = body.slice(open + 1);
  const parts = inner === "" ? [] : inner.split(", ");
  return parts.length === n && parts.every(isArg);
}

/** Chạy câu gọi hàm (đúng số tham số) và trả giá trị cột v đã kiểm theo schema. */
export async function callFunction<S extends z.ZodType>(tx: Tx, sql: ApiCall, args: readonly unknown[], schema: S): Promise<z.output<S>> {
  if (!isCall(sql, args.length)) throw new Error("callFunction: bad call " + sql);
  const r = await tx.query(sql, args);
  return schema.parse(r.rows[0]?.["v"] ?? null);
}
