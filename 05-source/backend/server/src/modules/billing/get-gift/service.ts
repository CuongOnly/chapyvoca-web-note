/**
 * @file 05-source/backend/server/src/modules/billing/get-gift/service.ts
 * @purpose Chạy `get-gift`: trạng thái một lượt tặng theo mã (chờ / đã nhận + số tiền); mã không có → 404
 * @exports run
 * @reuses core/db (callFunction, withPublicRequest)
 * @standards ADR-0019
 * @change openspec/changes/add-launch-access
 */
import type { getGiftContract } from "@classplay/schemas";
import { z } from "zod";
import type { AppDeps } from "../../../core/app/app-deps";
import { callFunction } from "../../../core/db/call-function";
import { withPublicRequest } from "../../../core/db/with-request";
import { HttpError } from "../../../core/http/http-error";
import type { RouteInput } from "../../../core/http/route-from-contract";

const NOT_FOUND = 404;
const state = z.object({ status: z.enum(["pending", "paid"]), amountVnd: z.number().int().min(0).nullable() }).nullable();

/** Chạy `get-gift`. */
export async function run(input: RouteInput<typeof getGiftContract>, deps: AppDeps) {
  const s = await withPublicRequest(deps.pool, (tx) => callFunction(tx, "select api.gift_status($1) as v", [input.params.code], state));
  if (!s) throw new HttpError(NOT_FOUND, "error.notFound");
  return s;
}
