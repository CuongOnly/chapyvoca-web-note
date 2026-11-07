/**
 * @file 05-source/frontend/content/src/zh/pinyin-of.ts
 * @purpose Pinyin có dấu thanh của một từ/câu bất kỳ (pinyin-pro, theo ngữ cảnh) — dự phòng khi từ chưa có trong từ điển dự án
 * @exports pinyinOf
 * @reuses pinyin-pro (ADR-0016)
 * @standards CC-01
 * @change openspec/changes/zh-learning-plus
 */
import { pinyin } from "pinyin-pro";

/** Pinyin có dấu thanh (các âm cách nhau một khoảng trắng). */
export function pinyinOf(text: string): string {
  return pinyin(text);
}
