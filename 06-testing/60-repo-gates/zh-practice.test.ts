// @purpose Gói luyện tập theo cấp (add-practice-progression): bộ dựng thuần (bỏ câu thiếu dữ liệu / không chứa từ đang học / trùng; mẫu câu trùng giữa cấp chỉ giữ ở cấp thấp nhất; sắp ít chữ → nhiều chữ, cùng độ dài thì ít chữ chưa học trước) + gói thật trên đĩa (sắp tăng dần qua mọi khúc, không trùng, không trường trống, tổng khớp, manifest + sha256 khớp).
// @standards ADR-0015, SEC-24, ALG
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { parseWith, zhManifestSchema, zhPracticePackSchema } from "../../05-source/shared/schemas/src/index";
import { difficulty, practicePacks, PRACTICE_CHUNK } from "../../00-bootstrap/30-tools/content/zh-practice-lib.mjs";

const PACKS = resolve(import.meta.dirname, "../../05-source/frontend/app-classroom/public/packs/zh");
const HAN = /[\u3400-\u9fff]/gu;
const han = (z: string): number => (z.match(HAN) ?? []).length;
const packOf = (json: string) => {
  const p = parseWith(zhPracticePackSchema, JSON.parse(json));
  if (!p.ok) throw new Error("bad practice pack");
  return p.value;
};
const rowsOf = (json: string): [number, string, string, string][] => packOf(json).rows;

describe("practice pack builder", () => {
  const files = practicePacks({
    "1": {
      words: ["我", "你", "好", "们"],
      sentences: [[3, "你好吗？", "nǐ hǎo ma?", "Bạn khỏe không?", "t"], [1, "你好！", "nǐ hǎo!", "Xin chào!", "t"], [2, "你好！", "nǐ hǎo!", "Xin chào!", "t"], [4, "我", "", "tôi", "t"]],
      examples: [[7, "我爱你。", "wǒ ài nǐ.", "Tôi yêu bạn.", 0, ""], [7, "他走了。", "tā zǒu le.", "Anh ấy đi rồi.", -1, ""], [8, "我们好。", "wǒmen hǎo.", "Chúng tôi tốt.", 0, ""]],
    },
    "2": { words: ["们"], sentences: [[9, "你好！", "nǐ hǎo!", "Xin chào!", "t"], [10, "我们", "wǒmen", "chúng tôi", "t"]], examples: [] },
  });
  const by = new Map(files.map((f) => [f.file, rowsOf(f.json)]));

  it("drops incomplete, duplicate and off-target rows, keeping shared sentences in the lowest level", () => {
    expect(by.get("practice-sentences-1-0.json")?.map((r) => r[0])).toEqual([1, 3]); // 2 trùng, 4 thiếu pinyin
    expect(by.get("practice-sentences-2-0.json")?.map((r) => r[1])).toEqual(["我们"]); // "你好！" đã ở cấp 1
    expect(by.get("practice-examples-1-0.json")?.map((r) => r[0])).toEqual([800, 700]); // 701 không chứa từ đang học
  });

  it("orders by Chinese characters, then by characters not learned yet", () => {
    expect(difficulty("我爱你。", new Set(["我", "你"]))).toEqual([3, 1]);
    expect(by.get("practice-examples-1-0.json")?.map((r) => r[1])).toEqual(["我们好。", "我爱你。"]); // cùng 3 chữ: "我们好" (0 chữ chưa học) trước "我爱你" (爱 chưa học)
  });

  it("is deterministic", () => {
    const again = practicePacks({ "1": { words: ["我"], sentences: [[1, "我", "wǒ", "tôi", ""]], examples: [] } });
    expect(again.map((f) => f.json)).toEqual(practicePacks({ "1": { words: ["我"], sentences: [[1, "我", "wǒ", "tôi", ""]], examples: [] } }).map((f) => f.json));
  });
});

describe("practice packs on disk", () => {
  const manifest = parseWith(zhManifestSchema, JSON.parse(readFileSync(resolve(PACKS, "manifest.json"), "utf8")));
  if (!manifest.ok) throw new Error("bad manifest");
  const entries = manifest.value.packs.filter((p) => p.kind === "practice-sentences" || p.kind === "practice-examples");
  const groups = new Map<string, typeof entries>();
  for (const e of entries) groups.set(`${e.kind}:${e.level ?? ""}`, [...(groups.get(`${e.kind}:${e.level ?? ""}`) ?? []), e]);

  it("exists for every level that has content", () => {
    expect(groups.has("practice-sentences:1")).toBe(true);
    expect(groups.has("practice-examples:7-9")).toBe(true);
  });

  it("every level runs easy to hard across chunks, without duplicates, empty fields or sha mismatch", () => {
    const sentencesSeen = new Set<string>();
    for (const [key, list] of groups) {
      const rows: [number, string, string, string][] = [];
      for (const e of [...list].sort((a, b) => (a.part ?? 0) - (b.part ?? 0))) {
        const json = readFileSync(resolve(PACKS, e.file), "utf8");
        expect(createHash("sha256").update(json).digest("hex")).toBe(e.sha256);
        const part = rowsOf(json);
        expect(part.length).toBeLessThanOrEqual(PRACTICE_CHUNK);
        expect(packOf(json).total).toBe(list.reduce((n, x) => n + x.count, 0));
        rows.push(...part);
      }
      const lens = rows.map((r) => han(r[1]));
      expect(lens, key).toEqual([...lens].sort((a, b) => a - b));
      expect(new Set(rows.map((r) => r[1])).size, key).toBe(rows.length);
      expect(rows.every((r) => han(r[1]) > 0 && r[2].trim() !== "" && r[3].trim() !== ""), key).toBe(true);
      if (key.startsWith("practice-sentences")) for (const r of rows) { expect(sentencesSeen.has(r[1]), r[1]).toBe(false); sentencesSeen.add(r[1]); }
    }
  });
});
