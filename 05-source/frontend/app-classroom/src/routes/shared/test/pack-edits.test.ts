/**
 * @file 05-source/frontend/app-classroom/src/routes/shared/test/pack-edits.test.ts
 * @purpose Kiểm thử áp bản sửa CMS lên gói: sửa thay dòng, xoá mềm bỏ dòng, thêm nối cuối (trừ bản xem trước), payload hỏng giữ dòng gốc, tệp chi tiết không thuộc CMS
 * @exports -
 * @reuses routes/shared/pack-edits
 * @standards TS-03, SEC-24
 * @change openspec/changes/add-admin-hsk-cms
 */
import { describe, expect, it } from "vitest";
import { applyPackEdits, packKeyOf } from "../pack-edits";

const word = { zh: "爱", pinyin: "ài", hanViet: "Ái", meaning: "Yêu thương", wordType: "Động từ", lesson: "Bài 1" };
const rows = [[1, "爱", "ài", "Ái", "Yêu, thích", "Động từ", "Bài 1"], [2, "八", "bā", "Bát", "Số 8", "Số từ", "Bài 1"]];

describe("packKeyOf", () => {
  it("maps index files to CMS keys and ignores detail files", () => {
    expect(packKeyOf("vocab-tu_vung_mau-7-9.json")).toBe("vocab:tu_vung_mau:7-9");
    expect(packKeyOf("grammar-3.json")).toBe("grammar:3");
    expect(packKeyOf("vocab-tu_vung_mau-1-d0.json")).toBeNull();
    expect(packKeyOf("grammar-../x.json")).toBeNull();
  });
});

describe("applyPackEdits", () => {
  it("replaces edited rows, drops deleted rows and appends added rows", () => {
    const out = applyPackEdits(rows, [
      { itemId: 1, op: "upsert", payload: word },
      { itemId: 2, op: "delete", payload: {} },
      { itemId: 1_000_001, op: "upsert", payload: { ...word, zh: "新", meaning: "Mới" } },
    ], { grammar: false, preview: false });
    expect(out).toEqual([[1, "爱", "ài", "Ái", "Yêu thương", "Động từ", "Bài 1"], [1_000_001, "新", "ài", "Ái", "Mới", "Động từ", "Bài 1"]]);
  });
  it("keeps the original row when the payload is broken and adds nothing to a preview", () => {
    const out = applyPackEdits(rows, [
      { itemId: 1, op: "upsert", payload: { zh: "" } },
      { itemId: 1_000_001, op: "upsert", payload: word },
    ], { grammar: false, preview: true });
    expect(out).toEqual(rows);
  });
  it("maps grammar payloads to grammar rows", () => {
    const g = [[983, "Đại từ", "Giải thích", "我"]];
    expect(applyPackEdits(g, [{ itemId: 983, op: "upsert", payload: { title: "Đại từ nhân xưng", explanation: "Mới", examples: "你" } }], { grammar: true, preview: false }))
      .toEqual([[983, "Đại từ nhân xưng", "Mới", "你"]]);
  });
});
