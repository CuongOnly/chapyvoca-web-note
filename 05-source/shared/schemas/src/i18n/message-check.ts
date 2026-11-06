/**
 * @file 05-source/shared/schemas/src/i18n/message-check.ts
 * @purpose Kiểm một bản dịch tiếng Anh so với tiếng Việt: cùng tập tham số {tên}, không HTML/thẻ, không công thức, độ dài — dùng chung cho admin UI, server và nhập Excel
 * @exports paramsOf, checkTranslation, TranslationProblem
 * @reuses result
 * @standards SEC-25 (ô Excel là dữ liệu, không công thức/HTML), rule 7, ADR-0013 §4
 * @change openspec/changes/add-translation-manager
 */
import { err, ok, type Result } from "../result";

/** Lý do một bản dịch bị từ chối. */
export type TranslationProblem = "params" | "html" | "formula" | "too_long";

const PARAM = /\{([a-zA-Z0-9_]+)\}/g;
const HTML = /<\s*\/?\s*[a-zA-Z!][^>]*>/;
const FORMULA = /^[=+\-@\t\r]/;
const MAX = 2000;

/** Tập tham số {x} đã sắp xếp. */
export function paramsOf(text: string): readonly string[] {
  return [...new Set([...text.matchAll(PARAM)].map((m) => m[1] ?? ""))].sort();
}

/** Bản dịch rỗng = hợp lệ (chưa dịch); có chữ thì phải khớp tham số và không chứa HTML/công thức. */
export function checkTranslation(vi: string, en: string): Result<string, TranslationProblem> {
  const text = en.trim();
  if (text === "") return ok("");
  if (text.length > MAX) return err("too_long");
  if (FORMULA.test(text)) return err("formula");
  if (HTML.test(text)) return err("html");
  return paramsOf(vi).join(",") === paramsOf(text).join(",") ? ok(text) : err("params");
}
