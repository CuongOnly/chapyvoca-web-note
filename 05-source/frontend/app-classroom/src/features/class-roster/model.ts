/**
 * @file 05-source/frontend/app-classroom/src/features/class-roster/model.ts
 * @purpose Model thuần của danh sách lớp: tách danh sách dán vào thành họ tên + tên gọi (không trùng), dựng lớp chia tổ đều, rút gọn thành roster StudentPublic cho game
 * @exports ParsedName, ListError, DraftClass, RosterView, MAX_TEAMS_UI, parseNames, buildClass, toRoster
 * @reuses schemas (classRecordSchema, parseWith, MAX_STUDENTS), contracts (StudentPublic, TeamPublic)
 * @standards TS-03, SEC-03 (game chỉ nhận StudentPublic), SEC-24, rule 9
 * @change openspec/changes/roster-editor
 */
import type { GradeBand, StudentPublic, TeamPublic } from "@classplay/contracts";
import { classRecordSchema, err, MAX_STUDENTS, ok, parseWith, type ClassRecord, type Result, type ValidationError } from "@classplay/schemas";

/** Một dòng đã tách: họ tên đầy đủ (S2, chỉ ở máy giáo viên) và tên gọi trên màn chiếu. */
export interface ParsedName { readonly fullName: string; readonly displayName: string }
/** Lỗi danh sách dán vào. */
export type ListError = "empty" | "too_many" | "too_long";
/** Dữ liệu form "Lớp mới". */
export interface DraftClass { readonly name: string; readonly gradeBand: GradeBand; readonly teamCount: number; readonly names: readonly ParsedName[] }
/** Roster đưa vào game (đúng hình dạng Roster của host). */
export interface RosterView { readonly students: readonly StudentPublic[]; readonly teams: readonly TeamPublic[]; readonly classId?: string } // classId: để đồng bộ biết tiết thuộc lớp nào (sync-v1)

/** Số tổ tối đa trên giao diện (≤ MAX_TEAMS của schema). */
export const MAX_TEAMS_UI = 6;
const MAX_NAME = 100;
const MAX_DISPLAY = 40;
const AVATARS = 12;
const CODE_DIGITS = 3;
const TEAM_COLORS = ["primary", "accent", "success", "warn", "decor", "focus"] as const;
const BULLET = /^(?:\d{1,3}[.)]\s*|[-*•+]\s*)/u;

/** Một dòng thô → họ tên sạch ("" nếu dòng trống). */
const cleanLine = (line: string): string => line.normalize("NFC").trim().replace(BULLET, "").replace(/\s+/gu, " ").trim();

/** Tên gọi: tên (từ cuối); trùng thì lấy 2 từ cuối; vẫn trùng thì thêm số thứ tự. */
function displayNames(fulls: readonly string[]): readonly string[] {
  const words = fulls.map((f) => f.split(" "));
  const given = words.map((w) => w.at(-1) ?? "");
  const tally = new Map<string, number>();
  for (const g of given) tally.set(g, (tally.get(g) ?? 0) + 1);
  const first = words.map((w, i) => ((tally.get(given.at(i) ?? "") ?? 0) > 1 ? w.slice(-2).join(" ") : (given.at(i) ?? "")));
  const seen = new Map<string, number>();
  return first.map((n) => {
    const k = (seen.get(n) ?? 0) + 1;
    seen.set(n, k);
    return (k === 1 ? n : `${n} ${String(k)}`).slice(0, MAX_DISPLAY);
  });
}

/** Tách danh sách dán (mỗi dòng một họ tên; bỏ dòng trống, số thứ tự, gạch đầu dòng). */
export function parseNames(text: string): Result<readonly ParsedName[], ListError> {
  const fulls = text.split(/\r?\n/u).map(cleanLine).filter((l) => l !== "");
  if (fulls.length === 0) return err("empty");
  if (fulls.length > MAX_STUDENTS) return err("too_many");
  if (fulls.some((f) => f.length > MAX_NAME)) return err("too_long");
  const shown = displayNames(fulls);
  return ok(fulls.map((fullName, i) => ({ fullName, displayName: shown.at(i) ?? fullName })));
}

/** Dựng lớp (chia tổ xoay vòng → đều nhau) và kiểm tra bằng classRecordSchema. */
export function buildClass(d: DraftClass, deps: { newId(): string; readonly now: number; teamName(n: number): string }): Result<ClassRecord, ValidationError> {
  const count = Math.max(0, Math.min(MAX_TEAMS_UI, Math.floor(d.teamCount)));
  const teams = Array.from({ length: count }, (_, n) => ({ id: deps.newId(), name: deps.teamName(n + 1), colorToken: TEAM_COLORS.at(n) ?? "primary" }));
  const students = d.names.map((p, i) => {
    const teamId = count > 0 ? teams.at(i % count)?.id : undefined;
    const base = { id: deps.newId(), code: `HS${String(i + 1).padStart(CODE_DIGITS, "0")}`, fullName: p.fullName, displayName: p.displayName, avatarId: `capy-${String((i % AVATARS) + 1)}` };
    return teamId === undefined ? base : { ...base, teamId };
  });
  return parseWith(classRecordSchema, { id: deps.newId(), name: d.name, gradeBand: d.gradeBand, updatedAt: deps.now, teams, students });
}

/** Lớp → roster cho game: CHỈ các trường StudentPublic (không họ tên đầy đủ, mã, năm sinh). */
export function toRoster(c: ClassRecord | null): RosterView {
  if (!c) return { students: [], teams: [] };
  return {
    classId: c.id,
    students: c.students.map((s) => {
      const base = { id: s.id, displayName: s.displayName, avatarId: s.avatarId };
      return s.teamId === undefined ? base : { ...base, teamId: s.teamId };
    }),
    teams: c.teams.map((t) => ({ id: t.id, name: t.name, colorToken: t.colorToken })),
  };
}
