/**
 * @file 05-source/backend/server/src/modules/admin/import-pack-preview/service.ts
 * @purpose Use-case `import-pack-preview`: đọc tệp .xlsx an toàn (chống zip bomb & công thức), đối chiếu với gói hiện hành và trả bản xem trước từng dòng (chưa ghi DB)
 * @exports run
 * @reuses core/db/with-request, core/zh-packs/{merge-pack,pack-xlsx}, ./db
 * @standards SEC-04, SEC-25
 * @change openspec/changes/add-admin-hsk-cms
 */
import type { importPackPreviewContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withAdminRequest } from "../../../core/db/with-request";
import { HttpError } from "../../../core/http/http-error";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { loadBaseItems, mergePackItems, nextCustomItemId } from "../../../core/zh-packs/merge-pack";
import { previewPackWorkbook } from "../../../core/zh-packs/pack-xlsx";
import { query } from "./db";

const BAD_REQUEST = 400;
const UNAVAILABLE = 503;

/** Chạy `import-pack-preview`. */
export async function run(input: RouteInput<typeof importPackPreviewContract>, deps: AppDeps, user: AuthUser) {
  const dir = deps.zhPacksDir ?? deps.assistant?.packsDir;
  if (!dir) throw new HttpError(UNAVAILABLE, "error.unavailable");
  const { packKey, file } = input.body;
  const [base, rows] = await Promise.all([
    loadBaseItems(dir, packKey),
    withAdminRequest(deps.pool, user.id, (tx) => query(tx, packKey)),
  ]);
  const edits = rows.map((r) => ({ itemId: r.item_id, op: r.op, payload: r.payload }));
  const merged = mergePackItems(packKey, base, edits);
  const bytes = new Uint8Array(Buffer.from(file, "base64"));
  const preview = await previewPackWorkbook(packKey, bytes, merged.items, nextCustomItemId(base, edits));
  if (!preview.ok) throw new HttpError(BAD_REQUEST, "error.file.invalid");
  return { packKey, counts: preview.value.counts, rows: [...preview.value.rows] };
}
