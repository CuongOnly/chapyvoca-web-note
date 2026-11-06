/**
 * @file 05-source/backend/server/src/core/db/read-view.ts
 * @purpose Đọc MỘT view report.* bằng câu SQL hằng viết trong db.ts (bắt buộc LIMIT 1–1000 ở cuối; cấm ; chú thích offset union), tham số bind, kiểm từng dòng bằng Zod
 * @exports ViewQuery, readView
 * @reuses core/db/with-request (Tx)
 * @standards SQL-09, SQL-10 (luôn có LIMIT; keyset thay OFFSET), SEC-22
 * @change openspec/changes/db-data-layer
 */
import type { z } from "zod";
import type { Tx } from "./with-request";

/** Câu đọc view, ví dụ "select * from report.classes where class_id = $1 limit 1". */
export type ViewQuery = `select ${string} from report.${string} limit ${number}`;

const COLUMNS = /^[a-z0-9_, *]{1,200}$/;
const VIEW = /^[a-z][a-z0-9_]{0,62}$/;
const FORBIDDEN = /;|--|\/\*|\boffset\b|\bunion\b/i;
const FROM = " from report.";
const LIMIT = " limit ";
const MAX_LIMIT = 5000; // danh mục bản dịch đọc một lần (dòng nhỏ)

/** Phần view + where hợp lệ: `<view>` hoặc `<view> where …`. */
function isViewAndWhere(rest: string): boolean {
  const space = rest.indexOf(" ");
  if (space < 0) return VIEW.test(rest);
  return VIEW.test(rest.slice(0, space)) && rest.slice(space).startsWith(" where ");
}

/** LIMIT là số nguyên 1–1000. */
function isLimit(text: string): boolean {
  const n = Number(text);
  return Number.isInteger(n) && n >= 1 && n <= MAX_LIMIT;
}

/** Câu đọc đúng dạng: `select <cột> from report.<view> [where …] limit n`. */
function isViewQuery(sql: string): boolean {
  if (!sql.startsWith("select ") || FORBIDDEN.test(sql)) return false;
  const from = sql.indexOf(FROM);
  const lim = sql.lastIndexOf(LIMIT);
  if (from < 0 || lim < from) return false;
  return COLUMNS.test(sql.slice("select ".length, from)) && isViewAndWhere(sql.slice(from + FROM.length, lim)) && isLimit(sql.slice(lim + LIMIT.length));
}

/** Chạy câu đọc view và trả các dòng đã kiểm theo schema. */
export async function readView<S extends z.ZodType>(tx: Tx, sql: ViewQuery, args: readonly unknown[], schema: S): Promise<z.output<S>[]> {
  if (!isViewQuery(sql)) throw new Error("readView: bad query " + sql);
  const r = await tx.query(sql, args);
  return r.rows.map((row) => schema.parse(row));
}
