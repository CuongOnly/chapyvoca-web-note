/**
 * @file 05-source/shared/testing/src/fixtures/builders.ts
 * @purpose Dựng dữ liệu GIẢ cho test (học sinh, tổ, câu hỏi mcq/pairs) — tên giả tiếng Việt, id thương hiệu; không bao giờ dùng dữ liệu lớp thật
 * @exports sid, tid, qid, rt, fakeStudents, fakeTeams, mcqQuestion, pairsQuestion
 * @reuses contracts (StudentPublic, TeamPublic, McqQuestion, PairsQuestion, branded ids)
 * @standards CC-13, TS-03 (chỉ dữ liệu giả)
 * @change openspec/changes/testing-kit
 */
import type { McqQuestion, PairsQuestion, QuestionId, RichText, StudentId, StudentPublic, TeamId, TeamPublic } from "@classplay/contracts";

/* eslint-disable @typescript-eslint/consistent-type-assertions -- id thương hiệu cho dữ liệu giả của test (không qua schema) */
/** Id học sinh giả. */
export const sid = (s: string): StudentId => s as StudentId;
/** Id tổ giả. */
export const tid = (s: string): TeamId => s as TeamId;
/** Id câu hỏi giả. */
export const qid = (s: string): QuestionId => s as QuestionId;
/* eslint-enable @typescript-eslint/consistent-type-assertions */

/** Chữ thường. */
export const rt = (text: string): RichText => ({ text, format: "plain" });

const NAMES = ["An", "Bình", "Chi", "Dương", "Em", "Giang", "Hoa", "Khôi", "Lan", "Minh", "Nam", "Oanh"];

/** `n` học sinh giả chia đều `teams` tổ. */
export function fakeStudents(n: number, teams = 2): StudentPublic[] {
  return Array.from({ length: n }, (_, i) => ({ id: sid(`s${String(i)}`), displayName: `${NAMES[i % NAMES.length] ?? "Bạn"} ${String(i)}`, avatarId: "capy-1", teamId: tid(`t${String(i % Math.max(1, teams))}`) }));
}

/** `n` tổ giả. */
export function fakeTeams(n = 2): TeamPublic[] {
  const colors = ["primary", "accent", "success", "warn"] as const;
  return Array.from({ length: n }, (_, i) => ({ id: tid(`t${String(i)}`), name: `Tổ ${String(i + 1)}`, colorToken: colors[i % colors.length] ?? "primary" }));
}

/** Câu trắc nghiệm giả. */
export function mcqQuestion(id = "q-mcq"): McqQuestion {
  return {
    id: qid(id), kind: "mcq", subject: "math", gradeBand: "g3-5", difficulty: 1, bloom: "remember", source: "sample",
    prompt: rt("5 x 6 = ?"), explanation: rt("5 nhân 6 bằng 30"),
    options: [{ id: "a", text: rt("30") }, { id: "b", text: rt("11") }, { id: "c", text: rt("56") }], correctOptionIds: ["a"],
  };
}

/** Câu ghép cặp giả. */
export function pairsQuestion(id = "q-pairs"): PairsQuestion {
  return {
    id: qid(id), kind: "pairs", subject: "chemistry", gradeBand: "g6-9", difficulty: 2, bloom: "remember", source: "sample",
    prompt: rt("Ghép chất"), explanation: rt("Ký hiệu hoá học"),
    pairs: [{ left: rt("H2O"), right: rt("Nước") }, { left: rt("NaCl"), right: rt("Muối ăn") }, { left: rt("O2"), right: rt("Khí oxi") }],
  };
}
