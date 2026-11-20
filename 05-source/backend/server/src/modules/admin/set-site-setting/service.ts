/**
 * @file 05-source/backend/server/src/modules/admin/set-site-setting/service.ts
 * @purpose Use-case `set-site-setting`: chạy db.ts trong withAdminRequest (CSDL kiểm platform_admin) rồi định hình phản hồi. Không SQL, không HTTP.
 * @exports run
 * @reuses core/db/with-request
 * @standards CC-04, CC-08, CC-12, SEC-04
 * @change openspec/changes/add-admin-console
 */
import { parseSettingValue } from "@classplay/schemas";
import { HttpError } from "../../../core/http/http-error";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { invalidateSaleState } from "../../../core/billing/sale-state";
import { withAdminRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import type { setSiteSettingContract } from "@classplay/schemas";
import { query } from "./db";

const BAD_REQUEST = 400;

/** Chạy `set-site-setting`. */
export async function run(input: RouteInput<typeof setSiteSettingContract>, deps: AppDeps, user: AuthUser) {
  const parsed = parseSettingValue(input.params.key, input.body.value);
  if (!parsed.ok) throw new HttpError(BAD_REQUEST, "error.setting.invalid");
  await withAdminRequest(deps.pool, user.id, (tx) => query(tx, { key: input.params.key, value: parsed.value }));
  invalidateSaleState(); // chế độ bán gói đổi → máy chủ áp ngay
  return { ok: true as const };
}
