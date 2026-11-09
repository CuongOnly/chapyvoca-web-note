/**
 * @file 05-source/backend/server/src/modules/learner/get-my-league/service.ts
 * @purpose Hạng của chính học viên trong kỳ (cùng cách xếp với bảng công khai)
 * @exports run
 * @reuses core/league/rank-league, core/db/with-request, modules/public/get-league/db
 * @standards SEC-01, rule 6
 * @change openspec/changes/add-learner-league
 */
import type { getMyLeagueContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withLearnerRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { rankLeague } from "../../../core/league/rank-league";
import { query } from "../../public/get-league/db";

/** Hạng của tôi. */
export async function run(input: RouteInput<typeof getMyLeagueContract>, deps: AppDeps, user: AuthUser) {
  const rows = await withLearnerRequest(deps.pool, user.id, (tx) => query(tx, input.query));
  const ranked = rankLeague(rows, input.query.period);
  const me = ranked.find((r) => r.me);
  return { rank: me && me.xp > 0 ? me.rank : null, xp: me?.xp ?? 0, sections: me?.sections ?? 0, total: ranked.filter((r) => r.xp > 0).length };
}
