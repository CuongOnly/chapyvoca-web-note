/**
 * @file 05-source/backend/server/src/modules/learner/sync-learner-xp/db.ts
 * @purpose Gọi api.learner_add_xp (lô JSON, tham số — không ghép chuỗi)
 * @exports query
 * @reuses core/db/call-function
 * @standards SQL-07
 * @change openspec/changes/add-learner-league
 */
import type { XpEvent } from "@classplay/schemas";
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** XP thực nhận. */
export function query(tx: Tx, events: readonly XpEvent[]): Promise<number> {
  return callFunction(tx, "select api.learner_add_xp($1::jsonb) as v", [JSON.stringify(events)], z.coerce.number().int().min(0));
}
