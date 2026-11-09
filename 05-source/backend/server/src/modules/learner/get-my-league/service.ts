/**
 * @file 05-source/backend/server/src/modules/learner/get-my-league/service.ts
 * @purpose Hạng của chính học viên: đọc dòng của tôi + đếm người đứng trên (theo chỉ mục) — đúng cả khi bảng rất dài
 * @exports run
 * @reuses modules/public/get-league/db, core/db/with-request
 * @standards SEC-01, ALG
 * @change openspec/changes/add-learner-league
 */
import type { getMyLeagueContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withLearnerRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { aboveCount, countRows, myRow } from "../../public/get-league/db";

/** Hạng của tôi. */
export function run(input: RouteInput<typeof getMyLeagueContract>, deps: AppDeps, user: AuthUser) {
  return withLearnerRequest(deps.pool, user.id, async (tx) => {
    const me = await myRow(tx, input.query);
    const total = await countRows(tx, input.query);
    if (!me) return { rank: null, xp: 0, sections: 0, total };
    return { rank: (await aboveCount(tx, input.query, me.xp, me.sections)) + 1, xp: me.xp, sections: me.sections, total };
  });
}
