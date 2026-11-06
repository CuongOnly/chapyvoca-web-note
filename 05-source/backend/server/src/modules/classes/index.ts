/**
 * @file 05-source/backend/server/src/modules/classes/index.ts
 * @purpose Danh sách route của nhóm classes (một dòng mỗi hành động)
 * @exports classesModule
 * @reuses core/app/register-modules
 * @standards TS-07 (public surface only), CC-01
 * @change openspec/changes/server-core
 */
import type { RouteDef } from "../../core/http/route-from-contract";
import { route as createClass } from "./create-class/route";
import { route as importRoster } from "./import-roster/route";
import { route as getClassRoster } from "./get-class-roster/route";
import { route as getClasses } from "./get-classes/route";

/** Route của nhóm classes. */
export const classesModule: readonly RouteDef[] = [createClass, importRoster, getClasses, getClassRoster];
