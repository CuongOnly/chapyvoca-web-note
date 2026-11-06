/**
 * @file 05-source/frontend/storage/src/ports/repos.ts
 * @purpose Bộ ba kho (lớp, sự kiện, câu hỏi) mà app nhận qua một tham số
 * @exports Repos
 * @reuses ports/*
 * @standards CC-04
 * @change openspec/changes/storage-local
 */
import type { ClassRepo } from "./class-repo";
import type { EventRepo } from "./event-repo";
import type { QuestionRepo } from "./question-repo";
import type { SyncRepo } from "./sync-repo";

/** Bộ ba kho mà app dùng. */
export interface Repos { readonly classes: ClassRepo; readonly events: EventRepo; readonly questions: QuestionRepo; readonly sync: SyncRepo }
