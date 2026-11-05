/**
 * @file 05-source/shared/schemas/src/class.schema.ts
 * @purpose Bản ghi lớp lưu cục bộ (lớp + học sinh + tổ) và file sao lưu có phiên bản; strict, không nhận cột S1, học sinh chỉ trỏ tới tổ có thật
 * @exports storedStudentSchema, classRecordSchema, classBackupSchema, StoredStudent, ClassRecord, ClassSummary, MAX_STUDENTS, MAX_TEAMS
 * @reuses ids, text
 * @standards TS-03, SEC-24, ADR-0004 (danh sách lớp là S2 nội bộ; không cột S1)
 * @change openspec/changes/storage-local
 */
import { z } from "zod";
import { idTextSchema, studentIdSchema, teamIdSchema } from "./ids";
import { cleanText } from "./text";

/** Giới hạn sĩ số một lớp. */
export const MAX_STUDENTS = 100;
/** Giới hạn số tổ. */
export const MAX_TEAMS = 12;

/** Cắt độ dài thô trước, rồi trim + NFC, rồi giới hạn thật. */
const name = (max: number) => z.string().max(max * 4).transform((s) => s.trim().normalize("NFC")).pipe(cleanText(max));

const gradeBandSchema = z.enum(["preschool", "g1-2", "g3-5", "g6-9", "g10-11"]);

const teamSchema = z.strictObject({ id: teamIdSchema, name: name(40), colorToken: z.string().regex(/^[a-z0-9-]{1,32}$/) });

/** Một học sinh lưu trên máy giáo viên (fullName là S2, không bao giờ vào game). */
export const storedStudentSchema = z.strictObject({
  id: studentIdSchema,
  code: z.string().regex(/^[A-Za-z0-9_-]{1,32}$/),
  fullName: name(100),
  displayName: name(40),
  avatarId: idTextSchema,
  teamId: teamIdSchema.exactOptional(),
  birthYear: z.number().int().min(1990).max(2035).exactOptional(),
});

/** Id trong mảng phải duy nhất. */
const uniqueIds = (items: readonly { readonly id: string }[]): boolean => new Set(items.map((i) => i.id)).size === items.length;

/** Một lớp: học sinh ≤ 100, tổ ≤ 12, id duy nhất, teamId phải thuộc danh sách tổ. */
export const classRecordSchema = z.strictObject({
  id: idTextSchema,
  name: name(60),
  gradeBand: gradeBandSchema,
  updatedAt: z.number().int().min(0),
  teams: z.array(teamSchema).max(MAX_TEAMS).refine(uniqueIds, "duplicate team id"),
  students: z.array(storedStudentSchema).max(MAX_STUDENTS).refine(uniqueIds, "duplicate student id"),
}).refine((c) => {
  const teams = new Set<string>(c.teams.map((t) => t.id));
  return c.students.every((s) => s.teamId === undefined || teams.has(s.teamId));
}, { message: "unknown team", path: ["students"] });

/** File sao lưu một lớp (định dạng có phiên bản, chỉ nhận đúng thẻ). */
export const classBackupSchema = z.strictObject({
  format: z.literal("chapyvoca.class"),
  version: z.literal(1),
  class: classRecordSchema,
});

/** Học sinh đã kiểm tra. */
export type StoredStudent = z.output<typeof storedStudentSchema>;
/** Lớp đã kiểm tra. */
export type ClassRecord = z.output<typeof classRecordSchema>;
/** Dòng tóm tắt cho danh sách lớp. */
export interface ClassSummary {
  readonly id: string;
  readonly name: string;
  readonly gradeBand: ClassRecord["gradeBand"];
  readonly studentCount: number;
  readonly updatedAt: number;
}
