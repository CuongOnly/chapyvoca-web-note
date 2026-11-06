/**
 * @file 05-source/frontend/app-classroom/src/features/lesson-recap/index.ts
 * @purpose Public surface of feature lesson-recap
 * @exports buildRecap, Recap, RecapRow, RecapTag, RecapDialog
 * @reuses lesson-recap/model, lesson-recap/view
 * @standards TS-07, CC-01
 * @change openspec/changes/volunteer-answers
 */
export { buildRecap, type Recap, type RecapRow, type RecapTag } from "./model";
export { RecapDialog } from "./view";
