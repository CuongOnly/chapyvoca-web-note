/**
 * @file 05-source/backend/server/src/modules/admin/import-pack-apply/service.ts
 * @purpose Use-case `import-pack-apply`: server đọc và kiểm lại tệp .xlsx rồi ghi toàn bộ dòng hợp lệ (new/changed) trong 1 giao dịch và xoá đệm phiên bản
 * @exports run
 * @reuses core/db/with-request, core/zh-packs/{merge-pack,pack-xlsx}, ./db
 * @standards SEC-04, SEC-25
 * @change openspec/changes/add-admin-hsk-cms
 */
import type { importPackApplyContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withAdminRequest } from "../../../core/db/with-request";
import { HttpError } from "../../../core/http/http-error";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { invalidatePackEditsCache, loadBaseItems, mergePackItems, nextCustomItemId } from "../../../core/zh-packs/merge-pack";
import { previewPackWorkbook } from "../../../core/zh-packs/pack-xlsx";
import { applyEdits, listEdits } from "./db";

const BAD_REQUEST = 400;
const UNAVAILABLE = 503;

/** Chạy `import-pack-apply`. */
export async function run(input: RouteInput<typeof importPackApplyContract>, deps: AppDeps, user: AuthUser) {
  const dir = deps.zhPacksDir ?? deps.assistant?.packsDir;
  if (!dir) throw new HttpError(UNAVAILABLE, "error.unavailable");
  const { packKey, file } = input.body;
  const base = await loadBaseItems(dir, packKey);
  const bytes = new Uint8Array(Buffer.from(file, "base64"));
  const out = await withAdminRequest(deps.pool, user.id, async (tx) => {
    const rows = await listEdits(tx, packKey);
    const edits = rows.map((r) => ({ itemId: r.item_id, op: r.op, payload: r.payload }));
    const merged = mergePackItems(packKey, base, edits);
    const preview = await previewPackWorkbook(packKey, bytes, merged.items, nextCustomItemId(base, edits));
    if (!preview.ok) throw new HttpError(BAD_REQUEST, "error.file.invalid");
    const applied = preview.value.accepted.length > 0 ? await applyEdits(tx, packKey, preview.value.accepted) : 0;
    return { applied, rejected: preview.value.counts.rejected };
  });
  invalidatePackEditsCache(packKey);
  return { packKey, applied: out.applied, rejected: out.rejected };
}
