// @purpose Pipeline nhập: CSV (dấu phẩy / chấm phẩy + BOM / tab, ngoặc kép), xlsx, ánh xạ cột tiếng Việt có/không dấu, câu hỏi 3 loại, lỗi theo dòng/cột, danh sách lớp.
// @standards CC-13, TS-03 (dữ liệu giả), SEC-24
import { describe, expect, it } from "vitest";
import { importQuestions, importRoster, parseCsv, questionTemplateCsv, readXlsx } from "../src/index";
import { makeXlsx } from "./xlsx-fixture";

const ids = () => { let n = 0; return () => `q-${String(++n)}`; };
const defaults = { subject: "math", gradeBand: "g3-5" } as const;
const HEAD = ["Câu hỏi", "Loại", "A", "B", "C", "D", "Đáp án", "Giải thích"];
const ROWS = [
  ["2 + 3 = ?", "Trắc nghiệm", "4", "5", "6", "", "B", "Hai cộng ba bằng năm."],
  ["Thủ đô của Việt Nam?", "Điền", "", "", "", "", "Hà Nội|Ha Noi", "Hà Nội là thủ đô."],
  ["Nước sôi ở 100 °C (áp suất thường).", "Đúng sai", "", "", "", "", "Đúng", "Ở 1 atm nước sôi ở 100 °C."],
];
const csv = (rows: readonly (readonly string[])[], sep = ",") => rows.map((r) => r.map((c) => (/[",;\n]/u.test(c) ? `"${c.replace(/"/gu, '""')}"` : c)).join(sep)).join("\r\n");
const table = (r: ReturnType<typeof parseCsv>) => { if (!r.ok) throw new Error(r.error); return r.value; };

describe("CSV reader", () => {
  it("handles quotes, escaped quotes, CRLF, embedded newlines", () => {
    expect(table(parseCsv('a,"b, c","d ""e"""\r\n1,"x\ny",3'))).toEqual([["a", "b, c", 'd "e"'], ["1", "x\ny", "3"]]);
  });
  it("detects ; and tab delimiters and strips the BOM", () => {
    expect(table(parseCsv("\uFEFFa;b;c\n1;2;3"))).toEqual([["a", "b", "c"], ["1", "2", "3"]]);
    expect(table(parseCsv("a\tb\n1\t2"))).toEqual([["a", "b"], ["1", "2"]]);
  });
  it("rejects unterminated quotes", () => {
    expect(parseCsv('a,"b\n1,2')).toEqual({ ok: false, error: "bad_csv" });
  });
});

describe("Excel files from Vietnamese teachers work", () => {
  it("comma CSV, semicolon CSV with BOM, no-diacritics headers and xlsx give equal questions", async () => {
    const a = importQuestions(table(parseCsv(csv([HEAD, ...ROWS]))), defaults, ids());
    const b = importQuestions(table(parseCsv(`\uFEFF${csv([HEAD.map((h) => h.normalize("NFD").replace(/\p{M}/gu, "").replace("Đ", "D")), ...ROWS], ";")}`)), defaults, ids());
    const x = await readXlsx(makeXlsx([HEAD, ...ROWS]));
    if (!x.ok) throw new Error(x.error);
    const c = importQuestions(x.value, defaults, ids());
    expect(a.errors).toEqual([]);
    expect(a.items).toHaveLength(3);
    expect(b.items).toEqual(a.items);
    expect(c.items).toEqual(a.items);
    const [mcq, short, tf] = a.items;
    expect(mcq?.kind === "mcq" && mcq.correctOptionIds).toEqual(["b"]);
    expect(short?.kind === "short" && short.accepted).toEqual(["Hà Nội", "Ha Noi"]);
    expect(tf?.kind === "truefalse" && tf.answer).toBe(true);
  });
});

describe("Questions import with row errors", () => {
  it("valid rows survive; bad rows name the row and column", () => {
    const r = importQuestions(table(parseCsv(csv([HEAD, ...ROWS, ["1 + 1 = ?", "Trắc nghiệm", "1", "2", "", "", "", "Một cộng một bằng hai."]]))), defaults, ids());
    expect(r.items).toHaveLength(3);
    expect(r.errors).toEqual([{ row: 5, column: "answer", code: "required" }]);
  });
  it("missing required columns is one file-level error", () => {
    const r = importQuestions(table(parseCsv("Tên,Tuổi\nAn,9")), defaults, ids());
    expect(r.items).toEqual([]);
    expect(r.errors.at(0)).toEqual({ row: 1, column: "prompt", code: "missing_column" });
  });
});

describe("Files are data, checked before parsing", () => {
  it("formula-looking text stays text; control characters are removed", () => {
    const r = importQuestions(table(parseCsv(csv([HEAD, ["=HYPERLINK(\"x\")\u0007", "Điền", "", "", "", "", "=1+1", "Giải\u0000 thích"]]))), defaults, ids());
    expect(r.items.at(0)?.prompt.text).toBe('=HYPERLINK("x")');
    expect(r.items.at(0)?.explanation.text).toBe("Giải thích");
  });
  it("too many rows, too long cells and poison headers are refused", () => {
    const many = ["Câu hỏi", ...Array.from({ length: 2001 }, () => "x")].join("\n");
    expect(parseCsv(many)).toEqual({ ok: false, error: "too_many_rows" });
    expect(parseCsv(`Câu hỏi\n${"x".repeat(2001)}`)).toEqual({ ok: false, error: "cell_too_long" });
    const r = importQuestions(table(parseCsv(csv([[...HEAD, "__proto__"], ROWS[0] ?? []]))), defaults, ids());
    expect(r.items).toHaveLength(1);
    expect(Object.getPrototypeOf(r.items.at(0))).toBe(Object.prototype);
  });
  it("zip bombs are refused from the zip directory, before reading the sheet", async () => {
    expect(await readXlsx(makeXlsx([HEAD, ...ROWS]), 1000)).toEqual({ ok: false, error: "too_large" });
  });
  it("garbage instead of xlsx is a read error, not a crash", async () => {
    expect(await readXlsx(new Uint8Array([1, 2, 3, 4]).buffer)).toEqual({ ok: false, error: "bad_xlsx" });
  });
});

describe("Imported formulas are detected", () => {
  it("a cell with a $…$ pair is stored as tex; plain stays plain", () => {
    const r = importQuestions(table(parseCsv(csv([HEAD, [String.raw`Tính $\frac{1}{2} + \frac{1}{3}$`, "Điền", "", "", "", "", "5/6", "Quy đồng mẫu số."]]))), defaults, ids());
    expect(r.items.at(0)?.prompt).toEqual({ text: String.raw`Tính $\frac{1}{2} + \frac{1}{3}$`, format: "tex" });
    expect(r.items.at(0)?.explanation.format).toBe("plain");
  });
});

describe("Roster import and template", () => {
  it("roster rows map Vietnamese headers; the template round-trips", () => {
    const r = importRoster(table(parseCsv("STT,Họ và tên,Tổ\nHS01,Nguyễn Văn An,Tổ 1\nHS02,,Tổ 2")));
    expect(r.items).toEqual([{ code: "HS01", fullName: "Nguyễn Văn An", team: "Tổ 1" }]);
    expect(r.errors).toEqual([{ row: 3, column: "fullName", code: "required" }]);
    const tpl = questionTemplateCsv();
    expect(tpl.startsWith("\uFEFF")).toBe(true);
    expect(importQuestions(table(parseCsv(tpl)), defaults, ids()).errors).toEqual([]);
  });
});

describe("Pairs questions (alchemist-match)", () => {
  it("reads 'ghép cặp' rows: = with spaces, => and →; a broken row becomes a row error", () => {
    const rows = [
      ["Câu hỏi", "Loại", "Đáp án", "Giải thích"],
      ["Ghép công thức với tên chất", "ghép cặp", "H2O = Nước; NaCl = Muối ăn; $x=2$ → nghiệm", "Ký hiệu hoá học"],
      ["Ghép từ", "ghep", "cat => con mèo; dog => con chó", "Từ vựng"],
      ["Ghép lỗi", "ghép cặp", "chỉ một vế", "x"],
    ];
    const r = importQuestions(table(parseCsv(csv(rows))), defaults, ids());
    const first = r.items[0];
    expect(first?.kind).toBe("pairs");
    if (first?.kind !== "pairs") return;
    expect(first.pairs.map((p) => [p.left.text, p.right.text])).toEqual([["H2O", "Nước"], ["NaCl", "Muối ăn"], ["$x=2$", "nghiệm"]]);
    expect(first.pairs[2]?.left.format).toBe("tex");
    expect(r.items).toHaveLength(2);
    expect(r.errors.map((e) => e.row)).toEqual([4]);
  });
});

describe("Chinese subject (fix-ui-audit)", () => {
  it("'Tiếng Trung', 'Hoa ngữ' and 'zh' in the Môn column become chinese; an empty column keeps the default", () => {
    const rows = ["Tiếng Trung", "Hoa ngữ", "zh", ""].map((m, i) => [`Câu ${String(i + 1)}`, "Điền", "", "", "", "", "đáp", "Vì", m]);
    const r = importQuestions(table(parseCsv(csv([[...HEAD, "Môn"], ...rows]))), { subject: "chinese", gradeBand: "g3-5" }, ids());
    expect(r.items.map((q) => q.subject)).toEqual(["chinese", "chinese", "chinese", "chinese"]);
  });
});
