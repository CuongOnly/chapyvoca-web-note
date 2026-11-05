/**
 * @file 05-source/frontend/app-classroom/src/features/class-roster/index.ts
 * @purpose Bề mặt công khai của feature class-roster (file duy nhất code khác được import)
 * @exports ClassRosterCard, RosterView, parseNames, buildClass, toRoster
 * @reuses ./view, ./model
 * @standards TS-07, CC-01
 * @change openspec/changes/roster-editor
 */
export { ClassRosterCard } from "./view";
export { buildClass, parseNames, toRoster } from "./model";
export type { RosterView } from "./model";
