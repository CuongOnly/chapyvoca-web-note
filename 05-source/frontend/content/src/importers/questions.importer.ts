/**
 * @file 05-source/frontend/content/src/importers/questions.importer.ts
 * @purpose Bảng câu hỏi → Question[] qua questionSchema: loại (trắc nghiệm/điền/đúng sai, tự đoán khi trống), đáp án theo loại, môn/khối/độ khó có mặc định; lỗi chỉ rõ dòng + cột
 * @exports QuestionDefaults, QUESTION_ALIASES, importQuestions
 * @reuses pipeline (toRecords, headerKey), schemas (questionSchema, parseWith), contracts (Question)
 * @standards SEC-24 (mọi dòng qua Zod), TS-03, rule 5
 * @change openspec/changes/content-import
 */
import type { GradeBand, Question, Subject } from "@classplay/contracts";
import { parseWith, questionSchema } from "@classplay/schemas";
import type { Table } from "../pipeline/limits";
import { toRecords, type FieldRecord } from "../pipeline/pipeline";
import type { ImportResult, RowError } from "../pipeline/result";
import { headerKey } from "../pipeline/sanitize";

/** Môn và khối dùng khi file không ghi. */
export interface QuestionDefaults { readonly subject: Subject; readonly gradeBand: GradeBand }

const LETTERS = ["a", "b", "c", "d", "e", "f"] as const;
/** Bí danh tiêu đề (đã qua headerKey). */
export const QUESTION_ALIASES: ReadonlyMap<string, readonly string[]> = new Map([
  ["prompt", ["cauhoi", "noidung", "noidungcauhoi", "question", "prompt"]],
  ["kind", ["loai", "dang", "loaicauhoi", "kind", "type"]],
  ["answer", ["dapan", "dapandung", "answer", "correct"]],
  ["explanation", ["giaithich", "loigiai", "explanation"]],
  ["subject", ["mon", "monhoc", "subject"]],
  ["grade", ["khoi", "lop", "khoilop", "grade"]],
  ["difficulty", ["dokho", "muc", "difficulty"]],
  ...LETTERS.map((l): [string, readonly string[]] => [l, [l, `dapan${l}`, `phuongan${l}`, `option${l}`]]),
]);

const KINDS = new Map([["tracnghiem", "mcq"], ["mcq", "mcq"], ["tn", "mcq"], ["dien", "short"], ["short", "short"], ["traloingan", "short"], ["tuluan", "short"], ["dungsai", "truefalse"], ["truefalse", "truefalse"], ["ds", "truefalse"], ["ghepcap", "pairs"], ["ghep", "pairs"], ["noi", "pairs"], ["pairs", "pairs"], ["matching", "pairs"]]);
/** Dấu tách vế trái/phải của một cặp (" = " phải có khoảng trắng để không cắt công thức $x=2$). */
const PAIR_SEPARATORS = ["=>", "→", " = "] as const;
const MAX_PAIRS = 12;
const TRUE = new Set(["dung", "d", "true", "t", "co", "yes", "x"]);
const FALSE = new Set(["sai", "s", "false", "f", "khong", "no"]);
const SUBJECTS = new Map<string, Subject>([["trung", "chinese"], ["tiengtrung", "chinese"], ["tiengtrungquoc", "chinese"], ["hoangu", "chinese"], ["zh", "chinese"], ["chinese", "chinese"], ["toan", "math"], ["math", "math"], ["van", "literature"], ["nguvan", "literature"], ["tiengviet", "literature"], ["anh", "english"], ["tienganh", "english"], ["english", "english"], ["su", "history"], ["lichsu", "history"], ["ly", "physics"], ["vatly", "physics"], ["hoa", "chemistry"], ["hoahoc", "chemistry"]]);
const BANDS: readonly [number, GradeBand][] = [[0, "preschool"], [2, "g1-2"], [5, "g3-5"], [9, "g6-9"], [11, "g10-11"]];

/** Ô → RichText: có cặp $…$ thì là công thức (tex), còn lại là chữ thường. */
const text = (t: string) => ({ text: t, format: /\$[^$]+\$/u.test(t) ? ("tex" as const) : ("plain" as const) });
/** "12", "-3,5", "0.25" là số (dấu phẩy thập phân kiểu Việt Nam). */
const isNumber = (s: string): boolean => s !== "" && Number.isFinite(Number(s.replace(",", ".")));

/** Loại câu: theo cột "Loại", hoặc đoán (có phương án → trắc nghiệm; đáp án đúng/sai → đúng sai; còn lại → điền). */
function kindOf(r: FieldRecord): string {
  const k = KINDS.get(headerKey(r.get("kind")));
  if (k) return k;
  if (LETTERS.some((l) => r.get(l) !== "")) return "mcq";
  const a = headerKey(r.get("answer"));
  return TRUE.has(a) || FALSE.has(a) ? "truefalse" : "short";
}

/** "H2O = Nước; NaCl = Muối ăn" → cặp trái/phải; null khi có cặp không tách được hoặc < 2 / > 12 cặp. */
function pairsOf(answer: string): Record<string, unknown> | null {
  const parts = answer.split(/[;\n]/u).map((x) => x.trim()).filter((x) => x !== "");
  const pairs = parts.map((part) => {
    const sep = PAIR_SEPARATORS.find((x) => part.includes(x));
    if (!sep) return null;
    const i = part.indexOf(sep);
    const left = part.slice(0, i).trim();
    const right = part.slice(i + sep.length).trim();
    return left && right ? { left: text(left), right: text(right) } : null;
  });
  if (pairs.length < 2 || pairs.length > MAX_PAIRS || pairs.some((x) => x === null)) return null;
  return { kind: "pairs", pairs };
}

/** Phần riêng theo loại; null = đáp án không hợp lệ. */
function answerPart(kind: string, r: FieldRecord): Record<string, unknown> | null {
  const answer = r.get("answer");
  if (kind === "mcq") {
    const options = LETTERS.filter((l) => r.get(l) !== "").map((id) => ({ id, text: text(r.get(id)) }));
    return { kind, options, correctOptionIds: answer.toLowerCase().split(/[\s,;]+/u).filter((x) => x !== "") };
  }
  if (kind === "pairs") return pairsOf(answer);
  if (kind === "truefalse") {
    const a = headerKey(answer);
    return TRUE.has(a) ? { kind, answer: true } : FALSE.has(a) ? { kind, answer: false } : null;
  }
  const accepted = answer.split("|").map((s) => s.trim()).filter((s) => s !== "");
  return { kind: "short", accepted, normalize: accepted.every(isNumber) ? "numeric" : "text" };
}

/** Khối "3" / "Lớp 3" / "g3-5" → GradeBand. */
function bandOf(raw: string, fallback: GradeBand): GradeBand {
  const key = headerKey(raw);
  if (key === "mamnon" || key === "preschool") return "preschool";
  const exact = BANDS.find(([, b]) => headerKey(b) === key);
  if (exact) return exact[1];
  const n = Number.parseInt(key.replace(/\D/gu, ""), 10);
  return Number.isFinite(n) ? (BANDS.find(([max]) => n <= max)?.[1] ?? fallback) : fallback;
}

/** Môn, khối, độ khó (mặc định khi trống/không hiểu). */
function metaOf(r: FieldRecord, d: QuestionDefaults) {
  const level = Number.parseInt(r.get("difficulty"), 10);
  return {
    subject: SUBJECTS.get(headerKey(r.get("subject"))) ?? d.subject, gradeBand: bandOf(r.get("grade"), d.gradeBand),
    difficulty: level >= 1 && level <= 5 ? level : 2, bloom: "remember", source: "teacher",
  };
}

/** Cột tương ứng với đường dẫn lỗi của Zod. */
const columnOf = (path: string): string => (/option|correct|accepted|answer/u.test(path) ? "answer" : (path.split(".").at(0) ?? "prompt"));

/** Một dòng → câu hỏi hoặc lỗi. */
function rowToQuestion(r: FieldRecord, d: QuestionDefaults, id: string): Question | RowError {
  const missing = (["prompt", "answer", "explanation"] as const).find((field) => r.get(field) === "");
  if (missing) return { row: r.row, column: missing, code: "required" };
  const part = answerPart(kindOf(r), r);
  if (!part) return { row: r.row, column: "answer", code: "invalid" };
  const parsed = parseWith(questionSchema, { id, ...metaOf(r, d), prompt: text(r.get("prompt")), explanation: text(r.get("explanation")), ...part });
  return parsed.ok ? parsed.value : { row: r.row, column: columnOf(parsed.error.issues.at(0)?.path ?? ""), code: "invalid" };
}

/** Bảng câu hỏi → câu hợp lệ + lỗi theo dòng. */
export function importQuestions(table: Table, defaults: QuestionDefaults, newId: () => string): ImportResult<Question> {
  const { records, errors } = toRecords(table, QUESTION_ALIASES, ["prompt", "answer"]);
  const items: Question[] = [];
  const rowErrors: RowError[] = [...errors];
  for (const r of records) {
    const q = rowToQuestion(r, defaults, newId());
    if ("kind" in q) items.push(q); else rowErrors.push(q);
  }
  return { items, errors: rowErrors, rows: records.length };
}
