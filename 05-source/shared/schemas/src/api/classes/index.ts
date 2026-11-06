/**
 * @file 05-source/shared/schemas/src/api/classes/index.ts
 * @purpose Barrel hợp đồng nhóm classes
 * @exports every *.contract.ts in this folder
 * @reuses -
 * @standards TS-07 (public surface only), CC-01
 * @change openspec/changes/server-core
 */
export { createClassContract } from "./create-class.contract";
export { importRosterContract } from "./import-roster.contract";
export { getClassesContract } from "./get-classes.contract";
export { getClassRosterContract } from "./get-class-roster.contract";
