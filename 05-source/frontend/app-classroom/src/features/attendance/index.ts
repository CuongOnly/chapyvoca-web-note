/**
 * @file 05-source/frontend/app-classroom/src/features/attendance/index.ts
 * @purpose Barrel của tính năng điểm danh
 * @exports AttendanceCard, toggleAbsent, presentRoster, presentCount
 * @reuses attendance/{model,view}
 * @standards TS-07
 * @change openspec/changes/attendance
 */
export { presentCount, presentRoster, toggleAbsent } from "./model";
export { AttendanceCard } from "./view";
