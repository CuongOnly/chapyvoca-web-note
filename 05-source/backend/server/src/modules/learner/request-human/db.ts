/**
 * @file 05-source/backend/server/src/modules/learner/request-human/db.ts
 * @purpose Gọi api.support_request_human
 * @exports query
 * @reuses core/db/call-function
 * @standards SQL-07
 * @change openspec/changes/add-chapy-assistant
 */
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Chuyển cuộc sang cần người. */
export async function query(tx: Tx, id: string): Promise<void> {
  await callFunction(tx, "select api.support_request_human($1::uuid) as v", [id], z.unknown());
}
