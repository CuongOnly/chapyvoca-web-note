/**
 * @file 05-source/shared/schemas/src/text.ts
 * @purpose Shared text rules for every schema: control-character checks and length-capped clean strings (3rd use → extracted)
 * @exports isCleanText, hasNoControl, cleanText
 * @reuses -
 * @standards SEC-24, TS-03
 * @change openspec/changes/schemas-v1
 */
import { z } from "zod";

/** No control characters except newline and tab (multi-line rich text). */
export const isCleanText = (s: string): boolean => !/\p{Cc}/u.test(s.replace(/[\n\t]/g, ""));

/** No control characters at all (single-line names, reasons, labels). */
export const hasNoControl = (s: string): boolean => !/\p{Cc}/u.test(s);

/** Single-line string of 1..max chars without control characters. */
export const cleanText = (max: number) => z.string().min(1).max(max).refine(hasNoControl, "control characters");
