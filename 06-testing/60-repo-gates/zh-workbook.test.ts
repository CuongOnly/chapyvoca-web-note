// @purpose Gộp câu ví dụ từ sổ Excel: tách khối ba dòng VÀ khối một dòng (nhờ căn pinyin), pinyin viết liền → cách theo từ (giữ dấu thanh + chữ hoa), pinyin sai chữ bị bỏ (không đoán), từ đa âm chỉ nhận ví dụ đúng cách đọc, câu đã có không thêm lại, bộ động từ ly hợp giữ nguyên; kết quả đọc lại bằng đúng bộ tách của app.
// @standards ADR-0015, rule 7
import { describe, expect, it } from "vitest";
import { mergeWorkbook, segmentWords, spacedPinyin, workbookExamples } from "../../00-bootstrap/30-tools/content/zh-workbook-lib.mjs";
import { parseExamples } from "../../05-source/frontend/content/src/zh/text";

/** Cách đọc không dấu tối thiểu cho các chữ trong test (thay pinyin-pro). */
const READ: Record<string, string[]> = {
  我: ["wo"], 爱: ["ai"], 的: ["de", "di"], 家: ["jia"], 人: ["ren"], 他: ["ta"], 吃: ["chi"], 面: ["mian"], 包: ["bao"],
  去: ["qu"], 北: ["bei"], 京: ["jing"], 还: ["hai", "huan"], 书: ["shu"], 没: ["mei"], 有: ["you"], 钱: ["qian"],
};
const readings = (ch: string): string[] => READ[ch] ?? [];
const words = new Set(["家人", "面包", "北京"]);

describe("zh workbook merge", () => {
  it("reads three-line and one-line example blocks", () => {
    const cell = "✍️ 我爱我的家人。\n Wǒàiwǒdejiārén.\n Tôi yêu gia đình của tôi.✍️ 他爱吃面包。 Tā ài chī miànbāo. Anh ấy thích ăn bánh mì.";
    expect(workbookExamples(cell, readings)).toEqual([
      { zh: "我爱我的家人。", pinyin: "Wǒàiwǒdejiārén.", vi: "Tôi yêu gia đình của tôi." },
      { zh: "他爱吃面包。", pinyin: "Tā ài chī miànbāo.", vi: "Anh ấy thích ăn bánh mì." },
    ]);
  });

  it("drops a one-line block whose pinyin does not match the characters", () => {
    expect(workbookExamples("✍️ 他爱吃面包。 Tā ài chī. Anh ấy thích ăn.", readings)).toEqual([]);
  });

  it("spaces run-together pinyin by dictionary words, keeping tones and capitals", () => {
    expect(segmentWords("我的家人", words)).toEqual([[0, 1], [1, 1], [2, 2]]);
    expect(spacedPinyin("我爱我的家人。", "Wǒàiwǒdejiārén.", readings, words)).toBe("Wǒ ài wǒ de jiārén.");
    expect(spacedPinyin("我去北京。", "WǒqùBěijīng.", readings, words)).toBe("Wǒ qù Běijīng.");
    expect(spacedPinyin("他爱吃面包。", "Tā ài chī miànbāo.", readings, words)).toBe("Tā ài chī miànbāo."); // người soạn đã tách từ → giữ
    expect(spacedPinyin("我爱我的家人。", "Wǒàiwǒ.", readings, words)).toBeNull();
  });

  it("appends new examples once, matches polyphones by reading, leaves separable verbs alone", () => {
    const indexes = [
      { deck: "tu_vung_mau", rows: [[1, "爱", "ài"], [2, "还", "hái"], [3, "还", "huán"]] },
      { deck: "dong_tu_ly_hop", rows: [[9, "爱", "ài"]] },
    ];
    const details = [
      { file: "vocab-tu_vung_mau-1-d0.json", deck: "tu_vung_mau", rows: [[1, "• 我爱我的家人。\n• Wǒ ài wǒ de jiārén。\n• Tôi yêu gia đình của tôi。", ""], [2, "", ""], [3, "", ""]] },
      { file: "vocab-dong_tu_ly_hop-1-d0.json", deck: "dong_tu_ly_hop", rows: [[9, "[Ghép] 我爱。(Wǒ ài.) - Tôi yêu.", ""]] },
    ];
    const sheet = [
      ["爱", "ài", "yêu", null, "✍️ 我爱我的家人。\n Wǒàiwǒdejiārén.\n Tôi yêu gia đình.✍️ 他爱吃面包。\n Tāàichīmiànbāo.\n Anh ấy thích ăn bánh mì."],
      ["还", "huán", "trả", null, "✍️ 他还书。\n Tāhuánshū.\n Anh ấy trả sách."],
    ];
    const { changed, stats } = mergeWorkbook(sheet, indexes, details, readings, words);
    expect(changed.map((c) => c.file)).toEqual(["vocab-tu_vung_mau-1-d0.json"]);
    const rows = new Map(changed[0]?.rows.map((r) => [r[0], String(r[1])]));
    expect(parseExamples(rows.get(1) ?? "").map((e) => [e.zh, e.pinyin, e.vi])).toEqual([
      ["我爱我的家人。", "Wǒ ài wǒ de jiārén。", "Tôi yêu gia đình của tôi。"],
      ["他爱吃面包。", "Tā ài chī miànbāo.", "Anh ấy thích ăn bánh mì."],
    ]);
    expect(rows.get(2)).toBe(""); // 还 hái không nhận ví dụ của 还 huán
    expect(parseExamples(rows.get(3) ?? "").map((e) => e.pinyin)).toEqual(["Tā huán shū."]);
    expect(stats).toMatchObject({ added: 2, duplicate: 1, unaligned: 0 });
  });
});
