/**
 * @file 05-source/backend/server/src/modules/admin/import-words-apply/service.ts
 * @purpose Use-case `import-words-apply`: trong MỘT giao dịch quản trị — kiểm lại từng dòng với từ điển hiện có (không tin client), áp các dòng mới/đổi, đếm dòng bị loại; xoá đệm danh sách công khai để người học thấy ngay
 * @exports run
 * @reuses modules/admin/import-words-preview (db, previewWordRows), ./db, core/cache/zh-words-cache
 * @standards CC-04, CC-12, SEC-04, SEC-25
 * @change openspec/changes/add-dictionary-excel
 */
import type { importWordsApplyContract, ZhWordInput } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { invalidateZhWords } from "../../../core/cache/zh-words-cache";
import { withAdminRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query as readWords } from "../import-words-preview/db";
import { previewWordRows } from "../import-words-preview/service";
import { query } from "./db";

/** Áp các dòng đã duyệt. */
export async function run(input: RouteInput<typeof importWordsApplyContract>, deps: AppDeps, user: AuthUser) {
  const out = await withAdminRequest(deps.pool, user.id, async (tx) => {
    const checked = previewWordRows(input.body.rows.map((r, i) => ({ ...r, row: i + 1 })), await readWords(tx));
    const good = checked.filter((r) => r.status === "new" || r.status === "changed")
      .map(({ zh, pinyin, meaning, wordType, hanViet }): ZhWordInput => ({ zh, pinyin, meaning, wordType, hanViet }));
    const applied = good.length > 0 ? await query(tx, good) : 0;
    return { applied, rejected: checked.filter((r) => r.status === "rejected").length };
  });
  if (out.applied > 0) invalidateZhWords(); // danh sách công khai thấy ngay
  return out;
}
