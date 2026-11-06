/**
 * @file 00-bootstrap/30-tools/i18n/catalog.mjs
 * @purpose Dựng danh mục khoá code từ mọi cặp vi/en.json: một dòng mỗi khoá (key, vi, en, params, file); khoá trùng cùng nội dung được gộp, khác nội dung = lỗi
 * @exports buildCatalog
 * @reuses dictionaries.mjs
 * @standards ADR-0013 §2, rule 7
 * @change openspec/changes/add-translation-manager
 */
import { findPairs, loadJson, paramsOf } from "./dictionaries.mjs";

/** Danh mục đã sắp xếp; ném khi một khoá có hai câu tiếng Việt khác nhau. */
export function buildCatalog(root = "05-source") {
  const byKey = new Map();
  for (const pair of findPairs(root)) {
    const vi = loadJson(pair.vi);
    const en = pair.hasEn ? loadJson(pair.en) : {};
    for (const [key, text] of Object.entries(vi)) {
      const row = { key, source: "code", vi: text, en: Object.hasOwn(en, key) ? en[key] : "", params: paramsOf(text), file: pair.vi };
      const prev = byKey.get(key);
      if (prev && prev.vi !== text) throw new Error(`i18n catalog — key ${key} has different Vietnamese in ${prev.file} and ${pair.vi}`);
      if (!prev || (!prev.en && row.en)) byKey.set(key, row); // giữ bản có tiếng Anh
    }
  }
  return [...byKey.values()].sort((a, b) => a.key.localeCompare(b.key));
}
