/**
 * @file 05-source/backend/server/src/modules/admin/set-site-setting/db.ts
 * @purpose Gọi đúng MỘT api.set_site_setting qua core/db/call-function. Không gì khác.
 * @exports query
 * @reuses core/db/call-function
 * @standards SQL-09, CC-12 (exactly one api.* / report.* call)
 * @change openspec/changes/add-admin-console
 */
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Gọi api.set_site_setting. */
export async function query(tx: Tx, input: { readonly key: string; readonly value: unknown }): Promise<void> {
  await callFunction(tx, "select api.set_site_setting($1, $2::jsonb) as v", [input.key, JSON.stringify(input.value)], z.unknown());
}
