/**
 * @file 05-source/frontend/app-classroom/src/features/question-bank/test/bank-list.test.ts
 * @purpose Danh sách câu đã lưu: câu mới nhất lên đầu (soạn tay và nhập file cùng dạng mã), cùng lô giữ thứ tự file, mã cũ xếp cuối; tóm tắt đáp án từng loại
 * @exports -
 * @reuses question-bank/bank-list, question-bank/editor-model
 * @standards CC-13, TS-03 (dữ liệu giả)
 * @change openspec/changes/fix-classroom-questions
 */
import { describe, expect, it } from "vitest";
import { answerOf, newQuestionId, sortNewest } from "../bank-list";
import { buildQuestion, emptyDraft } from "../editor-model";

const ctx = { subject: "chinese" as const, gradeBand: "g3-5" as const, yes: "Đúng", no: "Sai" };
const mcq = (id: string) => {
  const r = buildQuestion({ ...emptyDraft("mcq"), prompt: "你好?", options: ["Xin chào", "Tạm biệt", "", ""], correct: [0] }, { ...ctx, id });
  if (!r.ok) throw new Error(r.error);
  return r.value;
};

describe("Saved question list", () => {
  it("puts the newest first, keeps file order inside one import, and old ids last", () => {
    const t0 = 1_800_000_000_000;
    const imported = [`q-${t0.toString(36)}-000-aaaa`, `q-${t0.toString(36)}-001-bbbb`];
    const written = newQuestionId(t0 + 5000);
    const old = "t-2f6c1d1e-9a8b";
    const list = [old, ...imported, written].map(mcq);
    expect(sortNewest(list).map((q) => q.id)).toEqual([written, ...imported, old]);
  });

  it("summarises answers per kind", () => {
    expect(answerOf(mcq(newQuestionId()))).toEqual({ kind: "text", text: "Xin chào" });
    const tf = buildQuestion({ ...emptyDraft("truefalse"), prompt: "Đúng không?", answer: false }, { ...ctx, id: newQuestionId() });
    if (!tf.ok) throw new Error(tf.error);
    expect(answerOf(tf.value)).toEqual({ kind: "bool", value: false });
  });

  it("new ids are valid question ids", () => {
    expect(newQuestionId()).toMatch(/^t-[0-9a-z]+-000-[0-9a-f-]{8}$/u);
  });
});
