/**
 * @file 05-source/frontend/app-classroom/src/features/question-bank/test/editor-model.test.ts
 * @purpose Soạn câu hỏi thủ công: trắc nghiệm nhiều dòng (bỏ phương án trống, cần đáp án đúng), Đúng/Sai, Ghép ảnh – từ thành "pairs" + media cùng thứ tự (đúng hợp đồng questionSchema), lỗi theo mã; giải thích trống → tự soạn từ đáp án
 * @exports -
 * @reuses question-bank/editor-model
 * @standards CC-13, TS-03 (dữ liệu giả)
 * @change openspec/changes/add-picture-match
 */
import { describe, expect, it } from "vitest";
import { buildQuestion, emptyDraft, type Draft } from "../editor-model";

const ctx = { id: "t-1", subject: "english" as const, gradeBand: "g3-5" as const, yes: "Đúng", no: "Sai" };

describe("Question editor", () => {
  it("builds a multi-line multiple-choice question and skips empty choices", () => {
    const d: Draft = { ...emptyDraft("mcq"), prompt: "Dòng 1\nDòng 2?", options: ["Ba", "", "Bốn\n(4)", ""], correct: [2] };
    const r = buildQuestion(d, ctx);
    expect(r.ok).toBe(true);
    if (!r.ok || r.value.kind !== "mcq") return;
    expect(r.value.prompt.text).toBe("Dòng 1\nDòng 2?");
    expect(r.value.options.map((o) => o.id)).toEqual(["a", "c"]);
    expect(r.value.correctOptionIds).toEqual(["c"]);
    expect(r.value.explanation.text).toBe("—"); // đáp án đã hiện trên thẻ, không lặp lại
  });

  it("refuses incomplete drafts with a code", () => {
    expect(buildQuestion({ ...emptyDraft("mcq"), prompt: " " }, ctx)).toEqual({ ok: false, error: "prompt" });
    expect(buildQuestion({ ...emptyDraft("mcq"), prompt: "?", options: ["A", ""] }, ctx)).toEqual({ ok: false, error: "options" });
    expect(buildQuestion({ ...emptyDraft("mcq"), prompt: "?", options: ["A", "B"], correct: [] }, ctx)).toEqual({ ok: false, error: "correct" });
    const half = emptyDraft("picture").pictures.map((p, i) => (i < 2 ? { ...p, word: "run", caption: "x", assetId: i === 0 ? "img-a" : null } : p));
    expect(buildQuestion({ ...emptyDraft("picture"), prompt: "?", pictures: half }, ctx)).toEqual({ ok: false, error: "pictureRow" });
  });

  it("builds true/false", () => {
    const r = buildQuestion({ ...emptyDraft("truefalse"), prompt: "Trời xanh?", answer: false }, ctx);
    expect(r.ok && r.value.kind === "truefalse" && !r.value.answer && r.value.explanation.text === "—").toBe(true);
  });

  it("builds a picture – word question as pairs with media in the same order", () => {
    const pictures = [{ assetId: "img-run", caption: "Bé đang chạy", word: "run" }, { assetId: "img-swim", caption: "Bé đang bơi", word: "swim" }, { assetId: null, caption: "", word: "" }, { assetId: null, caption: "", word: "" }];
    const r = buildQuestion({ ...emptyDraft("picture"), prompt: "Ghép từ với ảnh", pictures }, ctx);
    expect(r.ok).toBe(true);
    if (!r.ok || r.value.kind !== "pairs") return;
    expect(r.value.pairs.map((p) => p.right.text)).toEqual(["run", "swim"]);
    expect(r.value.media?.map((m) => m.assetId)).toEqual(["img-run", "img-swim"]);
    expect(r.value.source).toBe("teacher");
  });
});
