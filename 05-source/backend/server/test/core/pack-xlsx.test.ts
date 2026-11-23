/**
 * @file 05-source/backend/server/test/core/pack-xlsx.test.ts
 * @purpose CMS Nội dung HSK: mục gốc kèm ví dụ + cách dùng từ tệp chi tiết (Admin thấy đúng nội dung học viên xem); Excel xuất có cột ví dụ / cách dùng và nhập lại không đổi gì; tệp Excel bố cục cũ (7 cột) vẫn nhập được và KHÔNG xoá ví dụ
 * @exports -
 * @reuses core/zh-packs (loadBaseItems, buildPackWorkbook, previewPackWorkbook, LEGACY_VOCAB_COLUMNS), core/config/load-config (defaultPacksDir)
 * @standards CC-13, SEC-24
 * @change openspec/changes/add-admin-hsk-cms
 */
import type { ZhPackItem, ZhPackPayload, ZhPackVocabPayload } from "@classplay/schemas";
import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";
import { defaultPacksDir } from "../../src/core/config/load-config";
import { loadBaseItems } from "../../src/core/zh-packs/merge-pack";
import { buildPackWorkbook, LEGACY_VOCAB_COLUMNS, previewPackWorkbook } from "../../src/core/zh-packs/pack-xlsx";

const DIR = defaultPacksDir();
const KEY = "vocab:tu_vung_mau:1";
const CUSTOM = 1_000_001;

/** Tệp Excel bố cục cũ (không có cột ví dụ / cách dùng) với một dòng đã có. */
async function legacyWorkbook(row: readonly (string | number)[]): Promise<Uint8Array> {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("vocab");
  ws.addRow([...LEGACY_VOCAB_COLUMNS]);
  ws.addRow([...row]);
  return new Uint8Array(await wb.xlsx.writeBuffer());
}

/** Từ đầu tiên của gói (lỗi nếu không phải từ vựng). */
function firstWord(items: readonly ZhPackItem[]): { readonly id: number; readonly word: ZhPackVocabPayload } {
  const it = items[0];
  if (!it || !("zh" in it.payload)) throw new Error("no base word");
  return { id: it.id, word: it.payload };
}

/** Ví dụ của payload từ vựng ("" nếu không có / không phải từ vựng). */
const examplesOf = (p: ZhPackPayload | undefined): string | undefined => (p && "zh" in p ? p.examples : "");

describe("HSK CMS keeps examples and usage", () => {
  it("base items carry the examples and usage learners see", async () => {
    const items = await loadBaseItems(DIR, KEY);
    const first = items[0]?.payload;
    expect(first && "zh" in first ? first.examples : "").toMatch(/^• /u);
    expect(first && "zh" in first ? first.usage : "").not.toBe("");
  });

  it("an exported workbook re-imports with nothing changed", async () => {
    const items = (await loadBaseItems(DIR, KEY)).slice(0, 20);
    const bytes = await buildPackWorkbook(KEY, items);
    const preview = await previewPackWorkbook(KEY, bytes, items, CUSTOM);
    expect(preview.ok && preview.value.counts).toEqual({ added: 0, changed: 0, unchanged: 20, rejected: 0 });
  });

  it("an old 7-column workbook still imports and keeps each word's examples", async () => {
    const items = (await loadBaseItems(DIR, KEY)).slice(0, 3);
    const { id, word } = firstWord(items);
    const unchanged = await previewPackWorkbook(KEY, await legacyWorkbook([id, word.zh, word.pinyin, word.hanViet, word.meaning, word.wordType, word.lesson]), items, CUSTOM);
    expect(unchanged.ok && unchanged.value.counts.unchanged).toBe(1); // không bị coi là "đã sửa" chỉ vì thiếu cột ví dụ
    const edited = await previewPackWorkbook(KEY, await legacyWorkbook([id, word.zh, word.pinyin, word.hanViet, "Nghĩa mới", word.wordType, word.lesson]), items, CUSTOM);
    expect(examplesOf(edited.ok ? edited.value.accepted[0]?.payload : undefined)).toBe(word.examples); // sửa nghĩa không làm mất ví dụ
  });
});
