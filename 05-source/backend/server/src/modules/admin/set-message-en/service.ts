/**
 * @file 05-source/backend/server/src/modules/admin/set-message-en/service.ts
 * @purpose Use-case `set-message-en`: trong một giao dịch quản trị — đọc tiếng Việt của khoá, kiểm bản dịch (tham số, HTML, công thức), ghi; khoá lạ → 404, bản dịch sai → 400
 * @exports run
 * @reuses modules/admin/get-messages/db (đọc), ./db (ghi), @classplay/schemas (checkTranslation)
 * @standards CC-04, CC-12, SEC-04, SEC-25
 * @change openspec/changes/add-translation-manager
 */
import { checkTranslation, type setMessageEnContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withAdminRequest } from "../../../core/db/with-request";
import { HttpError } from "../../../core/http/http-error";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query as readMessages } from "../get-messages/db";
import { query } from "./db";

const BAD_REQUEST = 400;
const NOT_FOUND = 404;

/** Lưu một bản dịch. */
export async function run(input: RouteInput<typeof setMessageEnContract>, deps: AppDeps, user: AuthUser) {
  await withAdminRequest(deps.pool, user.id, async (tx) => {
    const msg = (await readMessages(tx)).find((m) => m.key === input.params.key);
    if (!msg) throw new HttpError(NOT_FOUND, "error.notFound");
    const checked = checkTranslation(msg.vi, input.body.en);
    if (!checked.ok) throw new HttpError(BAD_REQUEST, "error.validation");
    await query(tx, { key: msg.key, en: checked.value });
  });
  return { ok: true as const };
}
