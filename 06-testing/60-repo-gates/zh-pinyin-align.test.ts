/**
 * @file 06-testing/60-repo-gates/zh-pinyin-align.test.ts
 * @purpose Cổng chất lượng pinyin (add-selection-gloss): căn pinyin đã soạn vào từng chữ cho MỌI mẫu câu, bài đọc, hội thoại theo nghề; số câu không khớp không được TĂNG so với mốc (223 — danh sách ở 09-docs/content/zh-pinyin-audit.md) — sửa dữ liệu thì hạ mốc xuống
 * @exports -
 * @reuses content/zh (alignPinyin, charReadings), public/packs/zh (chỉ đọc)
 * @standards rule 7 (chính xác nội dung), CC-13
 * @change openspec/changes/add-selection-gloss
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { alignPinyin } from "../../05-source/frontend/content/src/zh/align-pinyin";
import { charReadings } from "../../05-source/frontend/content/src/zh/pinyin-of";
import { ROOT } from "./run-tool";

const DIR = join(ROOT, "05-source/frontend/app-classroom/public/packs/zh");
/** Mốc hiện tại (chỉ được giảm khi dữ liệu được sửa). */
const BASELINE = 223;
const read = (name: string): unknown => JSON.parse(readFileSync(join(DIR, name), "utf8"));
const arr = (v: unknown, key: string): unknown[] => { const x: unknown = Reflect.get(Object(v), key); return Array.isArray(x) ? x : []; };
const str = (v: unknown, key: string | number): string => String(Reflect.get(Object(v), key) ?? "");

/** Mọi cặp (chữ Hán, pinyin đã soạn). */
function pairs(): [string, string][] {
  const out: [string, string][] = [];
  for (const lv of ["1", "2", "3", "4", "5", "6"]) for (const r of arr(read(`sentences-${lv}.json`), "rows")) out.push([str(r, 1), str(r, 2)]);
  for (const r of arr(read("readings.json"), "items")) out.push([str(r, "zh"), str(r, "pinyin")]);
  for (const c of arr(read("careers/index.json"), "items")) {
    const id = str(c, "id");
    if (!existsSync(join(DIR, "careers", `${id}.json`))) continue;
    for (const l of arr(read(`careers/${id}.json`), "lessons")) for (const d of arr(l, "dialogue")) out.push([str(d, "zh"), str(d, "pinyin")]);
  }
  return out;
}

describe("authored pinyin aligns to characters", () => {
  it(`mismatches stay at or below ${String(BASELINE)}`, () => {
    const bad = pairs().filter(([zh, py]) => !alignPinyin(zh, py, charReadings));
    expect(bad.length, bad.slice(0, 5).map(([zh, py]) => `${zh} | ${py}`).join("\n")).toBeLessThanOrEqual(BASELINE);
  }, 120_000);
});
