/**
 * @file 05-source/backend/server/src/modules/admin/import-messages-apply/service.ts
 * @purpose Use-case `import-messages-apply`: trong MỘT giao dịch quản trị — kiểm lại từng dòng với danh mục (không tin client), áp các dòng hợp lệ đã đổi, đếm dòng bị loại
 * @exports run
 * @reuses modules/admin/get-messages/db, modules/admin/import-messages-preview/service (previewRows), ./db
 * @standards CC-04, CC-12, SEC-04, SEC-25
 * @change openspec/changes/add-translation-manager
 */
import type { importMessagesApplyContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withAdminRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query as readMessages } from "../get-messages/db";
import { previewRows } from "../import-messages-preview/service";
import { query } from "./db";

/** Áp bản dịch đã duyệt. */
export async function run(input: RouteInput<typeof importMessagesApplyContract>, deps: AppDeps, user: AuthUser) {
  return withAdminRequest(deps.pool, user.id, async (tx) => {
    const checked = previewRows(input.body.rows.map((r, i) => ({ row: i + 1, key: r.key, en: r.en })), await readMessages(tx));
    const good = checked.filter((r) => r.status === "new" || r.status === "changed").map((r) => ({ key: r.key, en: r.en }));
    const applied = good.length > 0 ? await query(tx, good) : 0;
    return { applied, rejected: checked.filter((r) => r.status === "rejected").length };
  });
}
