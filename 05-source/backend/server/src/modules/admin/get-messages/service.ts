/**
 * @file 05-source/backend/server/src/modules/admin/get-messages/service.ts
 * @purpose Use-case `get-messages`: đọc danh mục trong giao dịch quản trị, lọc + tìm (khoá, tiếng Việt, tiếng Anh) + đếm khoá thiếu tiếng Anh
 * @exports run, filterMessages
 * @reuses core/db/with-request
 * @standards CC-04, CC-12, SEC-04
 * @change openspec/changes/add-translation-manager
 */
import type { getMessagesContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withAdminRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query, type Row } from "./db";

/** Lọc theo bộ lọc + chuỗi tìm (không phân biệt hoa thường). */
export function filterMessages(rows: readonly Row[], filter: "all" | "missing" | "obsolete", q: string): Row[] {
  const needle = q.trim().toLowerCase();
  return rows.filter((r) => {
    if (filter === "missing" && !(r.status === "active" && r.en === "")) return false;
    if (filter === "obsolete" && r.status !== "obsolete") return false;
    return needle === "" || [r.key, r.vi, r.en].some((x) => x.toLowerCase().includes(needle));
  });
}

/** Danh mục cho trang bản dịch. */
export async function run(input: RouteInput<typeof getMessagesContract>, deps: AppDeps, user: AuthUser) {
  const rows = await withAdminRequest(deps.pool, user.id, (tx) => query(tx));
  const active = rows.filter((r) => r.status === "active");
  return { messages: filterMessages(rows, input.query.filter, input.query.q), total: active.length, missing: active.filter((r) => r.en === "").length };
}
