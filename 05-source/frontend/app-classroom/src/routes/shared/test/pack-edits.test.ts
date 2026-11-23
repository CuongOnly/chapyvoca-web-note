/**
 * @file 05-source/frontend/app-classroom/src/routes/shared/test/pack-edits.test.ts
 * @purpose Kiểm thử áp bản sửa CMS lên gói: sửa thay dòng, xoá mềm bỏ dòng, thêm nối cuối (trừ bản xem trước), payload hỏng giữ dòng gốc; mỗi dòng từ vựng mang khúc chi tiết GỐC (xoá không làm lệch ví dụ), từ thêm tay ở khúc "ảo"; ví dụ / cách dùng của quản trị đè lên tệp chi tiết
 * @exports -
 * @reuses routes/shared/pack-edits
 * @standards TS-03, SEC-24
 * @change openspec/changes/add-admin-hsk-cms
 */
import { ZH_ADDED_PART, ZH_DETAIL_CHUNK } from "@classplay/schemas";
import { describe, expect, it } from "vitest";
import { applyDetailEdits, applyPackEdits, detailFileOf, isAddedPartFile, packKeyOf } from "../pack-edits";

const word = { zh: "爱", pinyin: "ài", hanViet: "Ái", meaning: "Yêu thương", wordType: "Động từ", lesson: "Bài 1" };
const NEW_EXAMPLE = ["• 新", "• xīn", "• mới"].join("\n");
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
    expect(out).toEqual([[1, "爱", "ài", "Ái", "Yêu thương", "Động từ", "Bài 1", 0], [1_000_001, "新", "ài", "Ái", "Mới", "Động từ", "Bài 1", ZH_ADDED_PART]]);
  });
  it("keeps the original row when the payload is broken and adds nothing to a preview", () => {
    const out = applyPackEdits(rows, [
      { itemId: 1, op: "upsert", payload: { zh: "" } },
      { itemId: 1_000_001, op: "upsert", payload: word },
    ], { grammar: false, preview: true });
    expect(out).toEqual(rows.map((r) => [...r, 0]));
  });
  it("keeps each word's ORIGINAL detail part when an earlier word is deleted (examples stay on the right word)", () => {
    const many = Array.from({ length: ZH_DETAIL_CHUNK + 2 }, (_, i) => [i + 1, "字", "zì", "Tự", "Chữ", "Danh từ", "Bài 1"]);
    const out = applyPackEdits(many, [{ itemId: 1, op: "delete", payload: {} }], { grammar: false, preview: false });
    const first = out.find((r) => Array.isArray(r) && r[0] === ZH_DETAIL_CHUNK + 1); // dòng đầu của khúc 1
    expect(Array.isArray(first) ? first[7] : null).toBe(1); // trước đây dồn lên → tưởng khúc 0 → mất ví dụ
  });
  it("maps grammar payloads to grammar rows", () => {
    const g = [[983, "Đại từ", "Giải thích", "我"]];
    expect(applyPackEdits(g, [{ itemId: 983, op: "upsert", payload: { title: "Đại từ nhân xưng", explanation: "Mới", examples: "你" } }], { grammar: true, preview: false }))
      .toEqual([[983, "Đại từ nhân xưng", "Mới", "你"]]);
  });
});

describe("detail files", () => {
  it("recognises detail / example files and the virtual part of hand-added words", () => {
    expect(detailFileOf("vocab-luong_tu-7-9-d3.json")).toEqual({ key: "vocab:luong_tu:7-9", kind: "d", deck: "luong_tu", level: "7-9", part: 3 });
    expect(detailFileOf("vocab-tu_vung_mau-1-e0.json")?.kind).toBe("e");
    expect(detailFileOf("vocab-tu_vung_mau-1.json")).toBeNull();
    expect(isAddedPartFile(`vocab-tu_vung_mau-1-d${String(ZH_ADDED_PART)}.json`)).toBe(true);
    expect(ZH_ADDED_PART).toBe(9999); // zh-store khớp tệp khúc ảo bằng /-[de]9999.json$/
  });
  it("puts the admin's examples and usage on the word learners open; empty text clears it", () => {
    const d = [[1, "• 旧", "cũ"], [2, "• 二", "hai"]];
    const out = applyDetailEdits(d, [
      { itemId: 1, op: "upsert", payload: { ...word, examples: NEW_EXAMPLE, usage: "" } },
      { itemId: 2, op: "upsert", payload: word }, // không gửi ví dụ → giữ nguyên
    ], 0);
    expect(out).toEqual([[1, NEW_EXAMPLE, ""], [2, "• 二", "hai"]]);
  });
  it("builds the virtual part from hand-added words only", () => {
    const out = applyDetailEdits([], [
      { itemId: 5, op: "upsert", payload: { ...word, examples: "• 五" } },
      { itemId: 1_000_002, op: "upsert", payload: { ...word, examples: "• 新", usage: "dùng" } },
    ], ZH_ADDED_PART);
    expect(out).toEqual([[1_000_002, "• 新", "dùng"]]);
  });
});
