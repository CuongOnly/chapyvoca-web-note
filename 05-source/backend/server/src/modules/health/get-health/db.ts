/**
 * @file 05-source/backend/server/src/modules/health/get-health/db.ts
 * @purpose Ping CSDL qua deps.ping (select 1 trên pool của app). Không gì khác.
 * @exports query
 * @reuses core/app/app-deps
 * @standards SQL-09, CC-12
 * @change openspec/changes/server-core
 */
import type { AppDeps } from "../../../core/app/app-deps";

/** CSDL còn trả lời? */
export function query(deps: AppDeps): Promise<boolean> {
  return deps.ping();
}
