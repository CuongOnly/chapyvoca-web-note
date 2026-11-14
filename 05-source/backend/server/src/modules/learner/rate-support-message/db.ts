/**
 * @file 05-source/backend/server/src/modules/learner/rate-support-message/db.ts
 * @purpose Gọi api.support_rate_message
 * @exports query
 * @reuses core/db/call-function
 * @standards SQL-07
 * @change openspec/changes/add-support-rating
 */
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Ghi đánh giá (id tin là chuỗi số → bigint ở CSDL). */
export async function query(tx: Tx, id: string, rating: 1 | 0 | -1): Promise<void> {
  await callFunction(tx, "select api.support_rate_message($1::bigint, $2) as v", [id, rating], z.unknown());
}
