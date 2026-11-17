/**
 * @file 05-source/shared/domain/test/pack-gate.test.ts
 * @purpose Luật khoá gói tiếng Trung: đọc đúng cấp từ mọi kiểu tên tệp (kể cả 7-9 và phần -d0/-e1/-10), HSK 1–2 + tệp không theo cấp luôn mở, bản xem trước giữ đúng 5 bài / 5 chủ đề / 5 điểm ngữ pháp / 20 câu phần đầu và chi tiết chỉ của từ đã xem trước
 * @exports -
 * @reuses zh/pack-gate
 * @standards CC-13, ADR-0019
 * @change openspec/changes/add-paywall
 */
import { describe, expect, it } from "vitest";
import { isLockedFile, packLevelOf, previewIdsOf, previewRows, vocabIndexOf } from "../src/zh/pack-gate";

describe("pack gate", () => {
  it("reads the HSK level from pack file names", () => {
    expect(packLevelOf("vocab-tu_vung_mau-3.json")).toBe("3");
    expect(packLevelOf("vocab-tu_vung_mau-7-9-d0.json")).toBe("7-9");
    expect(packLevelOf("practice-examples-7-9-10.json")).toBe("7-9");
    expect(packLevelOf("practice-sentences-5-1.json")).toBe("5");
    expect(packLevelOf("grammar-2.json")).toBe("2");
    expect(packLevelOf("lexicon.json")).toBeNull();
    expect(packLevelOf("../manifest.json")).toBeNull();
    expect(vocabIndexOf("vocab-tu_vung_mau-4-e1.json")).toBe("vocab-tu_vung_mau-4.json");
  });

  it("locks HSK 3 and up only", () => {
    expect(isLockedFile("sentences-2.json")).toBe(false);
    expect(isLockedFile("sentences-3.json")).toBe(true);
    expect(isLockedFile("grammar-7-9.json")).toBe(true);
    expect(isLockedFile("readings.json")).toBe(false);
  });

  it("keeps the first five lessons, topics and grammar points", () => {
    const vocab = Array.from({ length: 40 }, (_, i) => [i + 1, "字", "zì", "", "", "", `Bài ${String(Math.floor(i / 5) + 1)}`]);
    const kept = previewRows("vocab-index", vocab, 0, new Set());
    expect(kept).toHaveLength(25);
    expect(new Set(kept.map((r) => r[6])).size).toBe(5);
    const ids = previewIdsOf(vocab);
    expect(previewRows("vocab-detail", [[3, "a", "b"], [30, "a", "b"]], 0, ids).map((r) => r[0])).toEqual([3]);
    const sentences = Array.from({ length: 12 }, (_, i) => [i, "", "", "", `Chủ đề ${String(i % 7)}`]);
    expect(new Set(previewRows("sentences", sentences, 0, ids).map((r) => r[4])).size).toBe(5);
    expect(previewRows("grammar", sentences, 0, ids)).toHaveLength(5);
    expect(previewRows("practice-sentences", sentences, 0, ids)).toHaveLength(12);
    expect(previewRows("practice-sentences", sentences, 1, ids)).toHaveLength(0);
  });

  it("caps the preview when a whole level sits in one lesson or topic", () => {
    const oneLesson = Array.from({ length: 972 }, (_, i) => [i + 1, "字", "zì", "", "", "", "Bài 1"]);
    expect(previewRows("vocab-index", oneLesson, 0, new Set())).toHaveLength(50);
    expect(previewIdsOf(oneLesson).size).toBe(50);
    const oneTopic = Array.from({ length: 1000 }, (_, i) => [i, "", "", "", "Chủ đề"]);
    expect(previewRows("sentences", oneTopic, 0, new Set())).toHaveLength(100);
  });
});
