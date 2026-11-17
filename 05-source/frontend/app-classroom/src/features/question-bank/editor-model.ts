/**
 * @file 05-source/frontend/app-classroom/src/features/question-bank/editor-model.ts
 * @purpose Soạn câu hỏi thủ công (thuần, test được): bản nháp → Question đã kiểm bằng questionSchema — trắc nghiệm (2–6 phương án, ≥ 1 đáp án đúng), Đúng/Sai, Ghép ảnh – từ (2–4 cặp, mỗi cặp: ảnh + chú thích + từ → kind "pairs" + media cùng thứ tự, ADR-0020); nội dung giữ xuống dòng; giải thích trống → ghép ảnh: tự soạn "mô tả → từ"; trắc nghiệm / Đúng–Sai: "—" (thẻ đã hiện đáp án, không lặp)
 * @exports EditorKind, PictureRow, Draft, emptyDraft, MAX_OPTIONS, MAX_PICTURES, buildQuestion
 * @reuses @classplay/schemas (questionSchema, parseWith), contracts (Question, Subject, GradeBand)
 * @standards CC-05 (lỗi → Result), SEC-24 (dữ liệu qua schema), rule 7 (chữ mặc định do giao diện dịch)
 * @change openspec/changes/add-picture-match
 */
import type { GradeBand, Question, Subject } from "@classplay/contracts";
import { err, parseWith, questionSchema, type Result } from "@classplay/schemas";

/** Loại câu soạn tay. */
export type EditorKind = "mcq" | "truefalse" | "picture";
/** Một cặp ảnh – từ. */
export interface PictureRow { readonly assetId: string | null; readonly caption: string; readonly word: string }
/** Bản nháp. */
export interface Draft {
  readonly kind: EditorKind;
  readonly prompt: string;
  readonly explanation: string;
  readonly options: readonly string[];
  readonly correct: readonly number[];
  readonly answer: boolean;
  readonly pictures: readonly PictureRow[];
}

/** Số phương án tối đa. */
export const MAX_OPTIONS = 6;
/** Số cặp ảnh tối đa (media ≤ 4 mỗi câu). */
export const MAX_PICTURES = 4;
const MIN_ITEMS = 2;
const LETTER_A = 65;

/** Bản nháp trống. */
export const emptyDraft = (kind: EditorKind = "mcq"): Draft => ({
  kind, prompt: "", explanation: "", options: ["", "", "", ""], correct: [0], answer: true,
  pictures: Array.from({ length: MAX_PICTURES }, () => ({ assetId: null, caption: "", word: "" })),
});

const rt = (text: string) => ({ text: text.trim(), format: "plain" as const });
const letter = (i: number): string => String.fromCharCode(LETTER_A + i);

/** Phần riêng theo loại. */
function body(d: Draft): Record<string, unknown> | string {
  if (d.kind === "truefalse") return { kind: "truefalse", answer: d.answer, auto: "" }; // đáp án đã hiện trên thẻ — không lặp lại
  if (d.kind === "mcq") {
    const opts = d.options.map((text, i) => ({ id: letter(i).toLowerCase(), text: rt(text), i })).filter((o) => o.text.text !== "");
    const correct = opts.filter((o) => d.correct.includes(o.i)).map((o) => o.id);
    if (opts.length < MIN_ITEMS) return "options";
    if (correct.length === 0) return "correct";
    return { kind: "mcq", options: opts.map(({ id, text }) => ({ id, text })), correctOptionIds: correct, auto: "" }; // đáp án đã hiện trên thẻ — không lặp lại
  }
  const rows = d.pictures.filter((p) => p.assetId !== null || p.word.trim() !== "" || p.caption.trim() !== "");
  if (rows.length < MIN_ITEMS) return "pictures";
  if (rows.some((p) => p.assetId === null || p.word.trim() === "" || p.caption.trim() === "")) return "pictureRow";
  return {
    kind: "pairs", pairs: rows.map((p) => ({ left: rt(p.caption), right: rt(p.word) })),
    media: rows.map((p) => ({ kind: "image", assetId: p.assetId, alt: p.caption.trim() })), auto: rows.map((p) => `${p.caption.trim()} → ${p.word.trim()}`).join("\n"),
  };
}

/** Bản nháp → câu hỏi đã kiểm (lỗi = mã để giao diện dịch: prompt, options, correct, pictures, pictureRow, invalid). */
export function buildQuestion(d: Draft, ctx: { readonly id: string; readonly subject: Subject; readonly gradeBand: GradeBand; readonly yes: string; readonly no: string }): Result<Question, string> {
  if (d.prompt.trim() === "") return err("prompt");
  const b = body(d);
  if (typeof b === "string") return err(b);
  const { auto, ...rest } = b;
  const explanation = d.explanation.trim() || (typeof auto === "string" ? auto : "");
  const r = parseWith(questionSchema, {
    id: ctx.id, subject: ctx.subject, gradeBand: ctx.gradeBand, difficulty: 1, bloom: "remember", source: "teacher",
    prompt: rt(d.prompt), explanation: rt(explanation || "—"), ...rest,
  });
  return r.ok ? r : err("invalid");
}
