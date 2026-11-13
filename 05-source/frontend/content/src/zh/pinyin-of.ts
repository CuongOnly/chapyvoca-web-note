/**
 * @file 05-source/frontend/content/src/zh/pinyin-of.ts
 * @purpose Pinyin có dấu thanh của một từ/câu bất kỳ (pinyin-pro, theo ngữ cảnh) — dự phòng khi từ chưa có trong từ điển dự án
 * @exports pinyinOf, charReadings
 * @reuses pinyin-pro (ADR-0016)
 * @standards CC-01
 * @change openspec/changes/zh-learning-plus
 */
import { pinyin } from "pinyin-pro";

/** Pinyin có dấu thanh (các âm cách nhau một khoảng trắng). */
export function pinyinOf(text: string): string {
  return pinyin(text);
}

/** Mọi cách đọc (không dấu thanh) của MỘT chữ Hán — để căn pinyin đã soạn (align-pinyin). */
export function charReadings(ch: string): readonly string[] {
  const r: unknown = pinyin(ch, { multiple: true, type: "array", toneType: "none" });
  return Array.isArray(r) ? r.map(String) : [];
}
