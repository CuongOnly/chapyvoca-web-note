/**
 * @file 05-source/backend/server/src/modules/public/get-league/service.ts
 * @purpose 20 học viên dẫn đầu (chỉ người có XP trong kỳ — không danh sách cuối bảng)
 * @exports run
 * @reuses core/league/rank-league, core/db/with-request, ./db
 * @standards SEC-01, rule 6
 * @change openspec/changes/add-learner-league
 */
import { LEAGUE_TOP, type getLeagueContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import { withPublicRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { rankLeague } from "../../../core/league/rank-league";
import { query } from "./db";

/** Đầu bảng. */
export async function run(input: RouteInput<typeof getLeagueContract>, deps: AppDeps) {
  const rows = await withPublicRequest(deps.pool, (tx) => query(tx, input.query));
  const ranked = rankLeague(rows, input.query.period).filter((r) => r.xp > 0);
  return { rows: ranked.slice(0, LEAGUE_TOP).map((r) => ({ ...r, me: false })), total: ranked.length };
}
