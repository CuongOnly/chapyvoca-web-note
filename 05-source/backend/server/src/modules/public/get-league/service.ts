/**
 * @file 05-source/backend/server/src/modules/public/get-league/service.ts
 * @purpose 20 học viên dẫn đầu (chỉ người có XP trong kỳ — không danh sách cuối bảng), đệm 30 s theo bộ lọc
 * @exports run, isLeague
 * @reuses core/league/rank-league, core/cache/league-cache, core/db/with-request, ./db
 * @standards SEC-01, SEC (đệm chống tải), rule 6
 * @change openspec/changes/add-learner-league
 */
import type { getLeagueContract, LeagueRow } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import { cachedLeague } from "../../../core/cache/league-cache";
import { withPublicRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { rankLeague } from "../../../core/league/rank-league";
import { countRows, topRows } from "./db";

interface League { readonly rows: LeagueRow[]; readonly total: number }

/** Kiểu của giá trị trong đệm. */
export const isLeague = (v: unknown): v is League => typeof v === "object" && v !== null && Array.isArray(Reflect.get(v, "rows"));

/** Đầu bảng. */
export function run(input: RouteInput<typeof getLeagueContract>, deps: AppDeps): Promise<League> {
  const q = input.query;
  const key = `${q.period}|${q.level ?? ""}|${q.persona ?? ""}`;
  return cachedLeague(key, Date.now(), () => withPublicRequest(deps.pool, async (tx) => ({
    rows: rankLeague(await topRows(tx, q)).map((r) => ({ ...r, me: false })),
    total: await countRows(tx, q),
  })), isLeague);
}
