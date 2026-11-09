/**
 * @file 05-source/backend/server/src/core/league/rank-league.ts
 * @purpose Xếp hạng bảng thi đua (thuần): theo XP của kỳ giảm dần, bằng điểm thì nhiều phần xong hơn đứng trước, cùng XP + phần → cùng hạng (1, 1, 3); trả dòng không có id/email
 * @exports rankLeague
 * @reuses schemas (LeagueRow)
 * @standards ALG (xếp hạng ổn định), rule 6, SEC-01
 * @change openspec/changes/add-learner-league
 */
import type { LeagueRow } from "@classplay/schemas";

interface Source {
  readonly name: string | null; readonly hsk_level: LeagueRow["level"]; readonly persona: LeagueRow["persona"];
  readonly week_xp: number; readonly total_xp: number; readonly sections: number; readonly is_me: boolean;
}

/** Dòng view → dòng đã xếp hạng. */
export function rankLeague(rows: readonly Source[], period: "week" | "all"): LeagueRow[] {
  const xpOf = (r: Source): number => (period === "week" ? r.week_xp : r.total_xp);
  const sorted = [...rows].sort((a, b) => xpOf(b) - xpOf(a) || b.sections - a.sections);
  let rank = 0;
  return sorted.map((r, i) => {
    const prev = sorted.at(i - 1);
    if (i === 0 || !prev || xpOf(prev) !== xpOf(r) || prev.sections !== r.sections) rank = i + 1;
    return { rank, name: r.name, level: r.hsk_level, persona: r.persona, xp: xpOf(r), sections: r.sections, me: r.is_me };
  });
}
