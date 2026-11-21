/**
 * @file 05-source/backend/server/src/modules/admin/import-pack-preview/route.ts
 * @purpose Route `import-pack-preview` (chỉ platform_admin)
 * @exports route
 * @reuses core/auth/require-admin
 * @standards SEC-04, SEC-25
 * @change openspec/changes/add-admin-hsk-cms
 */
import { importPackPreviewContract } from "@classplay/schemas";
import { adminRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = adminRoute(importPackPreviewContract, run);
