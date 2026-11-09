/**
 * @file 05-source/backend/server/src/modules/public/get-league/db.ts
 * @purpose Đọc bảng thi đua: 20 dòng đầu đã sắp xếp trong SQL (theo chỉ mục), tổng số người có XP, dòng của tôi + số người đứng trên tôi — mọi câu là hằng, lọc cấp / bạn là ai bằng tham số
 * @exports topRows, countRows, myRow, aboveCount, Row, LeagueFilter
 * @reuses core/db/read-view
 * @standards SQL-06, SQL-07, SQL-10, ALG
 * @change openspec/changes/add-learner-league
 */
import { LEARNER_LEVELS, LEARNER_PERSONAS } from "@classplay/schemas";
import { z } from "zod";
import { readView } from "../../../core/db/read-view";
import type { Tx } from "../../../core/db/with-request";

const row = z.object({ name: z.string().nullable(), hsk_level: z.enum(LEARNER_LEVELS), persona: z.enum(LEARNER_PERSONAS), xp: z.number().int(), sections: z.number().int(), is_me: z.boolean() });
const count = z.object({ n: z.coerce.number().int() });

/** Một dòng view. */
export type Row = z.output<typeof row>;
/** Bộ lọc. */
export interface LeagueFilter { readonly period: "week" | "all"; readonly level?: string | undefined; readonly persona?: string | undefined }

const args = (f: LeagueFilter): unknown[] => [f.level ?? null, f.persona ?? null];

/** 20 dòng đầu (= LEAGUE_TOP; đã sắp xếp). */
export function topRows(tx: Tx, f: LeagueFilter): Promise<Row[]> {
  return f.period === "week"
    ? readView(tx, "select name, hsk_level, persona, xp, sections, is_me from report.league_week where ($1::text is null or hsk_level = $1) and ($2::text is null or persona = $2) order by xp desc, sections desc limit 20", args(f), row)
    : readView(tx, "select name, hsk_level, persona, xp, sections, is_me from report.league_all where ($1::text is null or hsk_level = $1) and ($2::text is null or persona = $2) order by xp desc, sections desc limit 20", args(f), row);
}

/** Số người có XP trong kỳ. */
export async function countRows(tx: Tx, f: LeagueFilter): Promise<number> {
  const r = f.period === "week"
    ? await readView(tx, "select count(*) as n from report.league_week where ($1::text is null or hsk_level = $1) and ($2::text is null or persona = $2) limit 1", args(f), count)
    : await readView(tx, "select count(*) as n from report.league_all where ($1::text is null or hsk_level = $1) and ($2::text is null or persona = $2) limit 1", args(f), count);
  return r.at(0)?.n ?? 0;
}

/** Dòng của tôi (nếu có XP trong kỳ và khớp lọc). */
export async function myRow(tx: Tx, f: LeagueFilter): Promise<Row | null> {
  const r = f.period === "week"
    ? await readView(tx, "select name, hsk_level, persona, xp, sections, is_me from report.league_week where is_me and ($1::text is null or hsk_level = $1) and ($2::text is null or persona = $2) limit 1", args(f), row)
    : await readView(tx, "select name, hsk_level, persona, xp, sections, is_me from report.league_all where is_me and ($1::text is null or hsk_level = $1) and ($2::text is null or persona = $2) limit 1", args(f), row);
  return r.at(0) ?? null;
}

/** Số người đứng TRÊN một mức (XP cao hơn, hoặc bằng XP mà nhiều phần hơn). */
export async function aboveCount(tx: Tx, f: LeagueFilter, xp: number, sections: number): Promise<number> {
  const a = [...args(f), xp, sections];
  const r = f.period === "week"
    ? await readView(tx, "select count(*) as n from report.league_week where ($1::text is null or hsk_level = $1) and ($2::text is null or persona = $2) and (xp > $3 or (xp = $3 and sections > $4)) limit 1", a, count)
    : await readView(tx, "select count(*) as n from report.league_all where ($1::text is null or hsk_level = $1) and ($2::text is null or persona = $2) and (xp > $3 or (xp = $3 and sections > $4)) limit 1", a, count);
  return r.at(0)?.n ?? 0;
}
