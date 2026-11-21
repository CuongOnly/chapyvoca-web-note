/**
 * @file 05-source/backend/server/src/modules/admin/admin-set-pack-item/service.ts
 * @purpose Use-case `admin-set-pack-item`: thêm mới (tự cấp mã ≥ 1 000 000), sửa hoặc xoá mềm 1 mục trong gói HSK/Ngữ pháp rồi xoá đệm phiên bản
 * @exports run
 * @reuses core/db/with-request, core/zh-packs/merge-pack, ./db
 * @standards SEC-04, SEC-24
 * @change openspec/changes/add-admin-hsk-cms
 */
import { isGrammarPackKey, zhPackGrammarPayloadSchema, zhPackVocabPayloadSchema, type adminSetPackItemContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withAdminRequest } from "../../../core/db/with-request";
import { HttpError } from "../../../core/http/http-error";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { invalidatePackEditsCache, loadBaseItems, nextCustomItemId } from "../../../core/zh-packs/merge-pack";
import { listEditIds, saveEdit } from "./db";

const BAD_REQUEST = 400;

/** Kiểm payload đúng loại gói (grammar vs vocab). */
function validatePayload(packKey: string, raw: unknown): Record<string, unknown> {
  const schema = isGrammarPackKey(packKey) ? zhPackGrammarPayloadSchema : zhPackVocabPayloadSchema;
  const parsed = schema.safeParse(raw);
  if (!parsed.success) throw new HttpError(BAD_REQUEST, "error.validation");
  return parsed.data;
}

/** Chạy `admin-set-pack-item`. */
export async function run(input: RouteInput<typeof adminSetPackItemContract>, deps: AppDeps, user: AuthUser) {
  const { packKey, op } = input.body;
  if (op === "delete" && input.body.itemId === null) throw new HttpError(BAD_REQUEST, "error.validation");
  const payload = op === "upsert" ? validatePayload(packKey, input.body.payload) : {};
  const dir = deps.zhPacksDir ?? deps.assistant?.packsDir ?? "";
  const base = input.body.itemId === null && dir ? await loadBaseItems(dir, packKey) : [];
  const itemId = await withAdminRequest(deps.pool, user.id, async (tx) => {
    const resolved = input.body.itemId ?? nextCustomItemId(base, (await listEditIds(tx, packKey)).map((r) => ({ itemId: r.item_id, op: "upsert", payload: {} })));
    await saveEdit(tx, { packKey, itemId: resolved, op, payload });
    return resolved;
  });
  invalidatePackEditsCache(packKey);
  return { packKey, itemId, op };
}
