/**
 * @file 05-source/shared/schemas/src/roster.schema.ts
 * @purpose One teacher import row: code, fullName, displayName?, birthYear?, team? — trimmed, NFC-normalised, strict (no extra columns)
 * @exports rosterRowSchema, RosterRow
 * @reuses -
 * @standards TS-03, SEC-24, ADR-0004 (roster is S2 internal data; no S1 columns accepted)
 * @change openspec/changes/schemas-v1
 */
import { z } from "zod";

/** No control characters at all in names. */
const noControl = (s: string): boolean => !/\p{Cc}/u.test(s);

/** Trim + Unicode NFC (Vietnamese typed with combining marks becomes one form), then limit length. */
const name = (max: number) => z.string().transform((s) => s.trim().normalize("NFC")).pipe(z.string().min(1).max(max).refine(noControl, "control characters"));

/** One roster row from a teacher's file. */
export const rosterRowSchema = z.strictObject({
  code: z.string().transform((s) => s.trim()).pipe(z.string().regex(/^[A-Za-z0-9_-]{1,32}$/)),
  fullName: name(100),
  displayName: name(40).exactOptional(),
  birthYear: z.number().int().min(1990).max(2035).exactOptional(),
  team: name(40).exactOptional(),
});

/** Parsed roster row. */
export type RosterRow = z.output<typeof rosterRowSchema>;
