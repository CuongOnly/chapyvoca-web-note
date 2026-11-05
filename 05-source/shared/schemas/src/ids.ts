/**
 * @file 05-source/shared/schemas/src/ids.ts
 * @purpose Branded id parsers (StudentId, TeamId, QuestionId) — the ONE file in this package allowed to cast to a brand (TS-02)
 * @exports studentIdSchema, teamIdSchema, questionIdSchema, idTextSchema
 * @reuses contracts (branded id types)
 * @standards TS-02, TS-04, SEC-24
 * @change openspec/changes/schemas-v1
 */
import type { QuestionId, StudentId, TeamId } from "@classplay/contracts";
import { z } from "zod";

/** Id text: 1–64 chars of letters, digits, _ and - (safe in URLs, keys and logs). */
export const idTextSchema = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/);

/** Parses a StudentId. */
export const studentIdSchema = idTextSchema.transform((s) => s as StudentId);
/** Parses a TeamId. */
export const teamIdSchema = idTextSchema.transform((s) => s as TeamId);
/** Parses a QuestionId. */
export const questionIdSchema = idTextSchema.transform((s) => s as QuestionId);
