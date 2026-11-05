/**
 * @file 05-source/shared/domain/src/scoring/award-policy.ts
 * @purpose Positive-only award validation + team resolution → points.awarded payload (Result, never throw)
 * @exports AwardError, MAX_POINTS, checkAward
 * @reuses schemas (Result, ok, err, PayloadOf), contracts (AwardInput)
 * @standards rule 6, CC-05, spec scoring
 * @change openspec/changes/domain-core
 */
import type { AwardInput, StudentId, TeamId } from "@classplay/contracts";
import { err, ok, type PayloadOf, type Result } from "@classplay/schemas";

/** Why an award was refused (the host turns this into a recoverable game.error). */
export type AwardError = "negative_points" | "not_integer" | "too_many_points" | "no_team";

/** Upper bound for one award. */
export const MAX_POINTS = 1000;

/** Validate a game's award and resolve its team. */
export function checkAward(input: AwardInput, teamOf: (s: StudentId) => TeamId | undefined): Result<PayloadOf<"points.awarded">, AwardError> {
  if (!Number.isInteger(input.points)) return err("not_integer");
  if (input.points < 0) return err("negative_points");
  if (input.points > MAX_POINTS) return err("too_many_points");
  const teamId = input.teamId ?? (input.studentId ? teamOf(input.studentId) : undefined);
  if (!teamId) return err("no_team");
  const base = { questionId: input.questionId, teamId, points: input.points, role: input.role, verdict: input.verdict };
  return ok(input.studentId ? { ...base, studentId: input.studentId } : base);
}
