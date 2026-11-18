/**
 * @file 05-source/backend/server/src/modules/admin/import-career-preview/route.ts
 * @purpose Route `import-career-preview` (quản trị)
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards ADR-0006
 * @change openspec/changes/add-career-content
 */
import { importCareerPreviewContract } from "@classplay/schemas";
import { adminRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = adminRoute(importCareerPreviewContract, run);
