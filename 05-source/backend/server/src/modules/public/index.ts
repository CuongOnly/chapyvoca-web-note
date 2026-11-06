/**
 * @file 05-source/backend/server/src/modules/public/index.ts
 * @purpose Danh sách route của nhóm public (một dòng mỗi hành động)
 * @exports publicModule
 * @reuses core/app/register-modules
 * @standards TS-07, CC-01
 * @change openspec/changes/add-admin-console
 */
import type { RouteDef } from "../../core/http/route-from-contract";
import { route as getPublicVersion } from "./get-public-version/route";
import { route as getSiteSettings } from "./get-site-settings/route";

/** Route của nhóm public. */
export const publicModule: readonly RouteDef[] = [getPublicVersion, getSiteSettings];
