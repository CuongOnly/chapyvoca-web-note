// @purpose Synthetic fixtures for schema tests: one valid object per shape (fake data only, TS-03).
// @standards CC-13, TS-03

const text = (t: string) => ({ text: t, format: "plain" as const });

const base = {
  id: "q-1",
  subject: "math" as const,
  gradeBand: "g3-5" as const,
  difficulty: 2,
  bloom: "apply" as const,
  prompt: text("2 + 3 = ?"),
  explanation: text("Hai cộng ba bằng năm."),
  source: "sample" as const,
};

/** One valid question of every kind. */
export const validQuestions = {
  mcq: { ...base, kind: "mcq", options: [{ id: "a", text: text("4") }, { id: "b", text: text("5") }], correctOptionIds: ["b"] },
  short: { ...base, kind: "short", accepted: ["5", "năm"], normalize: "numeric" },
  truefalse: { ...base, kind: "truefalse", answer: true },
  pairs: { ...base, kind: "pairs", pairs: [{ left: text("H2O"), right: text("nước") }, { left: text("NaCl"), right: text("muối") }] },
  sorting: {
    ...base, kind: "sorting",
    categories: [{ id: "even", label: text("Chẵn") }, { id: "odd", label: text("Lẻ") }],
    items: [{ id: "i2", content: text("2"), categoryId: "even" }, { id: "i3", content: text("3"), categoryId: "odd" }],
  },
  ordering: { ...base, kind: "ordering", items: [{ id: "x", content: text("1") }, { id: "y", content: text("2") }], correctOrder: ["x", "y"] },
} as const;

/** Valid roster row (fake person). */
export const validRow = { code: "HS001", fullName: "Nguyễn Thuỳ Ái Nhiên", displayName: "Nhiên", birthYear: 2015, team: "Tổ 1" };

/** Valid event envelope around a payload. */
export function envelope(type: string, payload: unknown): unknown {
  return { deviceId: "dev-1", seq: 7, hlc: { wallMs: 1_700_000_000_000, counter: 0 }, sessionId: "s-1", type, payload };
}
