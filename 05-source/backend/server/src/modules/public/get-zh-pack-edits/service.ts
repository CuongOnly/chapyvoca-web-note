/**
 * @file 05-source/backend/server/src/modules/public/get-zh-pack-edits/service.ts
 * @purpose Use-case `get-zh-pack-edits`: trả danh sách bản sửa/thêm/xoá mềm công khai của 1 gói HSK/Ngữ pháp kèm phiên bản ổn định (cho ETag/304)
 * @exports run
 * @reuses core/db/with-request, core/http/iso, core/zh-packs/merge-pack, ./db
 * @standards ADR-0006, PERFORMANCE
 * @change openspec/changes/add-admin-hsk-cms
 */
import type { getZhPackEditsContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import { withPublicRequest } from "../../../core/db/with-request";
import { iso } from "../../../core/http/iso";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { packEditsVersion } from "../../../core/zh-packs/merge-pack";
import { query } from "./db";

/** Chạy `get-zh-pack-edits`. */
export async function run(input: RouteInput<typeof getZhPackEditsContract>, deps: AppDeps) {
  const { packKey } = input.params;
  const rows = await withPublicRequest(deps.pool, (tx) => query(tx, packKey));
  const edits = rows.map((r) => ({ itemId: r.item_id, op: r.op, payload: r.payload, updatedAt: iso(r.updated_at) ?? "" }));
  return { packKey, version: packEditsVersion(packKey, edits), edits };
}
