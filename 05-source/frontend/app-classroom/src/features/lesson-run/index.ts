/**
 * @file 05-source/frontend/app-classroom/src/features/lesson-run/index.ts
 * @purpose Bề mặt công khai của feature lesson-run (file duy nhất code khác được import)
 * @exports LessonOverlay, VolunteerCard, createLessonRun, LessonRun, LessonSnapshot, bindJudgeKeys
 * @reuses ./model, ./view, ./keys
 * @standards TS-07, CC-01
 * @change openspec/changes/turn-flow
 */
export { bindJudgeKeys } from "./keys";
export { createLessonRun } from "./model";
export { createQuestionDeck } from "./question-deck";
export type { LessonRun, LessonSnapshot } from "./model";
export { LessonOverlay } from "./view";
export { VolunteerCard } from "./participation-view";
export { lessonOptions, setLessonOptions, useLessonOptions, type LessonFlow, type LessonOptions } from "./lesson-options";
export { LessonOptionsCard } from "./options-view";
