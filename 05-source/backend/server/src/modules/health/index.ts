/**
 * @file 05-source/backend/server/src/modules/health/index.ts
 * @purpose Danh sách route của nhóm health (một dòng mỗi hành động)
 * @exports healthModule
 * @reuses core/app/register-modules
 * @standards TS-07 (public surface only), CC-01
 * @change openspec/changes/server-core
 */
import type { RouteDef } from "../../core/http/route-from-contract";
import { route as getHealth } from "./get-health/route";

/** Route của nhóm health. */
export const healthModule: readonly RouteDef[] = [getHealth];
