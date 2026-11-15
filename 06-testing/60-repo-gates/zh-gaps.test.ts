// @purpose Từ điển còn thiếu (add-dictionary-gaps): bộ dựng thuần — cụm theo pinyin đã soạn + từng chữ chưa có, mục đã có nhưng thiếu trường, pinyin theo câu, Hán Việt suy từ từ đã biết, tần suất + câu ví dụ, sắp theo tần suất; tệp đã dựng qua Zod.
// @standards ADR-0015, SEC-24
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { buildGaps, hanVietTable } from "../../00-bootstrap/30-tools/content/zh-gaps-lib.mjs";
import { parseWith, zhGapsSchema } from "../../05-source/shared/schemas/src/index";

const SYL: Record<string, string> = { 我: "wǒ", 每: "měi", 天: "tiān", 练: "liàn", 习: "xí", 听: "tīng", 力: "lì", 好: "hǎo" };
const align = (zh: string): (string | null)[] => Array.from(zh).map((c) => SYL[c] ?? null);
const readingOf = (c: string): string => SYL[c] ?? "";

describe("buildGaps", () => {
  const { rows, examples } = buildGaps({
    lexicon: [["我", "wǒ", "tôi", "Đại từ", "Ngã"], ["好", "hǎo", "", "Tính từ", "Hảo"]],
    vocab: [{ zh: "练习", hanViet: "Luyện Tập" }, { zh: "听力", hanViet: "Thính Lực" }, { zh: "天", hanViet: "Thiên" }],
    sentences: [
      { zh: "我每天练习听力。", pinyin: "Wǒ měitiān liànxí tīnglì.", vi: "Tôi luyện nghe mỗi ngày." },
      { zh: "我练习。", pinyin: "Wǒ liànxí.", vi: "Tôi luyện tập." },
      { zh: "好。", pinyin: "Hǎo.", vi: "Tốt." },
    ],
    align, readingOf,
  });
  const get = (zh: string) => rows.find((r) => r[0] === zh);

  it("lists missing words grouped by authored pinyin with pinyin, Hán Việt, frequency and an example", () => {
    expect(get("练习")?.slice(0, 6)).toEqual(["练习", "liànxí", "Luyện Tập", "", "", 2]);
    expect(examples.at(get("练习")?.[6] ?? -1)).toEqual(["我每天练习听力。", "Tôi luyện nghe mỗi ngày."]);
    expect(get("每天")?.slice(0, 3)).toEqual(["每天", "měitiān", ""]);
    expect(get("练")?.slice(0, 3)).toEqual(["练", "liàn", "Luyện"]);
    expect(get("天")?.slice(0, 3)).toEqual(["天", "tiān", "Thiên"]);
  });

  it("lists known entries that miss a field with their current values, skips complete ones, sorts by frequency", () => {
    expect(get("好")?.slice(0, 5)).toEqual(["好", "hǎo", "Hảo", "Tính từ", ""]);
    expect(get("我")).toBeUndefined();
    expect(rows[0]?.[0]).toBe("练习");
  });

  it("derives per-character Hán Việt only when syllables line up", () => {
    const hv = hanVietTable([{ zh: "学习", hanViet: "học tập" }, { zh: "学", hanViet: "Học" }, { zh: "中国人", hanViet: "Trung Quốc" }]);
    expect([hv.get("学"), hv.get("习"), hv.get("中")]).toEqual(["Học", "Tập", undefined]);
  });
});

describe("shipped admin gap list", () => {
  it("parses through Zod and is sorted by frequency", () => {
    const raw: unknown = JSON.parse(readFileSync(resolve(import.meta.dirname, "../../05-source/frontend/app-admin/public/data/zh-gaps.json"), "utf8"));
    const r = parseWith(zhGapsSchema, raw);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.rows.length).toBeGreaterThan(1000);
    const f = r.value.rows.map((x) => x[5]);
    expect(f.every((n, i) => i === 0 || (f[i - 1] ?? 0) >= n)).toBe(true);
    expect(r.value.rows.every((x) => x[6] < r.value.examples.length)).toBe(true);
  });
});
