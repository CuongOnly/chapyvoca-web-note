/**
 * @file 05-source/backend/server/src/core/league/rank-league.ts
 * @purpose Đánh số hạng cho các dòng ĐÃ sắp xếp (XP giảm dần, rồi số phần xong): cùng XP + phần → cùng hạng (1, 1, 3); trả dòng không có id/email
 * @exports rankLeague
 * @reuses schemas (LeagueRow)
 * @standards ALG (xếp hạng ổn định), rule 6, SEC-01
 * @change openspec/changes/add-learner-league
 */
import type { LeagueRow } from "@classplay/schemas";

interface Source { readonly name: string | null; readonly hsk_level: LeagueRow["level"]; readonly persona: LeagueRow["persona"]; readonly xp: number; readonly sections: number; readonly is_me: boolean }

/** Dòng view (đã sắp xếp) → dòng có hạng. */
export function rankLeague(sorted: readonly Source[]): LeagueRow[] {
  let rank = 0;
  return sorted.map((r, i) => {
    const prev = sorted.at(i - 1);
    if (i === 0 || !prev || prev.xp !== r.xp || prev.sections !== r.sections) rank = i + 1;
    return { rank, name: r.name, level: r.hsk_level, persona: r.persona, xp: r.xp, sections: r.sections, me: r.is_me };
  });
}
