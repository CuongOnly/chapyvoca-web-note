// @purpose Gói nội dung tiếng Trung: bộ dựng thuần (cấp HSK chuẩn hoá, khúc 500 từ, cùng đầu vào → cùng byte) + gói thật trong public/packs/zh (tổng số khớp bản xuất SyncLearn, sha256 khớp, mọi tệp qua Zod).
// @standards ADR-0015, SEC-24
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  parseWith, zhGrammarPackSchema, zhVocabExamplesSchema, zhLexiconSchema, zhManifestSchema, zhReadingPackSchema, zhSentencePackSchema, zhVocabDetailSchema, zhVocabIndexSchema, zhPracticePackSchema,
} from "../../05-source/shared/schemas/src/index";
import { describe, expect, it } from "vitest";
import { buildPacks, DETAIL_CHUNK, levelOf } from "../../00-bootstrap/30-tools/content/zh-packs-lib.mjs";
import { examplesRows } from "../../00-bootstrap/30-tools/content/zh-examples-lib.mjs";

const PACKS = resolve(import.meta.dirname, "../../05-source/frontend/app-classroom/public/packs/zh");
/** Kiểm một gói đúng như lúc chạy (parseWith: khoá độc, độ sâu, số nút + Zod). */
function valid(kind: string, raw: unknown): boolean {
  switch (kind) {
    case "vocab-index": return parseWith(zhVocabIndexSchema, raw).ok;
    case "vocab-detail": return parseWith(zhVocabDetailSchema, raw).ok;
    case "sentences": return parseWith(zhSentencePackSchema, raw).ok;
    case "grammar": return parseWith(zhGrammarPackSchema, raw).ok;
    case "readings": return parseWith(zhReadingPackSchema, raw).ok;
    case "lexicon": return parseWith(zhLexiconSchema, raw).ok;
    case "vocab-examples": return parseWith(zhVocabExamplesSchema, raw).ok;
    case "practice-sentences": case "practice-examples": return parseWith(zhPracticePackSchema, raw).ok;
    default: return false;
  }
}

const word = (id: number, level: string) => ({ id, deck: "tu_vung_mau", hsk_level: level, chinese: "字" + String(id), pinyin: "zì", sino_vietnamese: "Tự", meaning_vi: "chữ", example: null, usage_context: "", word_type: "Danh từ", lesson: "Bài 1" });

describe("zh pack builder", () => {
  it("normalises HSK levels", () => {
    expect([levelOf("HSK 1"), levelOf("HSK 7-9"), levelOf("HSK 7–9"), levelOf("HSK 8"), levelOf(null)]).toEqual(["1", "7-9", "7-9", "7-9", null]);
  });

  it("splits a big level into detail chunks and is deterministic", () => {
    const vocabulary = Array.from({ length: DETAIL_CHUNK + 3 }, (_, i) => word(DETAIL_CHUNK + 3 - i, i % 2 ? "HSK 8" : "HSK 7-9"));
    const data = { vocabulary, sentences: [], grammar: [], readings: [] };
    const a = buildPacks(data);
    const b = buildPacks({ ...data, vocabulary: [...vocabulary].reverse() });
    expect(a.files.map((f) => f.file)).toEqual(["vocab-tu_vung_mau-7-9.json", "vocab-tu_vung_mau-7-9-d0.json", "vocab-tu_vung_mau-7-9-e0.json", "vocab-tu_vung_mau-7-9-d1.json", "vocab-tu_vung_mau-7-9-e1.json", "lexicon.json", "readings.json"]);
    expect(a.files.map((f) => f.json)).toEqual(b.files.map((f) => f.json));
    expect(a.manifest.totals.vocab).toBe(DETAIL_CHUNK + 3);
  });
});

describe("examples rows (ví dụ tách sẵn theo từ)", () => {
  it("keeps order, finds the target word, skips words without examples", () => {
    const detail = [[1, "• 我爱你。\n• Wǒ ài nǐ.\n• Tôi yêu bạn.\n• 爱好\n• àihào\n• sở thích", ""], [2, "", ""], [3, "[Tách] 帮了个忙 (bāng le gè máng) - giúp một tay", ""]];
    const index = [[1, "爱"], [2, "书"], [3, "帮忙"]];
    expect(examplesRows(detail, index)).toEqual([
      [1, "我爱你。", "Wǒ ài nǐ.", "Tôi yêu bạn.", 1, ""],
      [1, "爱好", "àihào", "sở thích", 0, ""],
      [3, "帮了个忙", "bāng le gè máng", "giúp một tay", -1, "Tách"],
    ]);
  });
});

describe("shipped zh packs", () => {
  const manifest = parseWith(zhManifestSchema, JSON.parse(readFileSync(resolve(PACKS, "manifest.json"), "utf8")));

  it("match the SyncLearn export totals", () => {
    expect(manifest.ok && manifest.value.totals).toEqual({ vocab: 12_567, sentences: 6500, grammar: 519, readings: 1 });
  });

  it("every file matches its sha256 and schema", () => {
    if (!manifest.ok) throw new Error("manifest invalid");
    for (const p of manifest.value.packs) {
      const text = readFileSync(resolve(PACKS, p.file), "utf8");
      expect(createHash("sha256").update(text).digest("hex"), p.file).toBe(p.sha256);
      expect(valid(p.kind, JSON.parse(text)), p.file).toBe(true);
    }
  });

  it("all pack files fit the offline cache with headroom (vite.config zh-packs maxEntries 200)", () => {
    const count = (dir: string): number => readdirSync(dir, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? count(resolve(dir, e.name)) : 1), 0);
    expect(count(PACKS)).toBeLessThanOrEqual(190);
  });

  it("every detail chunk has an examples pack equal to the parser output", () => {
    if (!manifest.ok) throw new Error("manifest invalid");
    const details = manifest.value.packs.filter((p) => p.kind === "vocab-detail");
    let total = 0;
    for (const d of details) {
      const base = d.file.replace(/-d(\d+)\.json$/, "");
      const read = (file: string): unknown => JSON.parse(readFileSync(resolve(PACKS, file), "utf8"));
      const detail = parseWith(zhVocabDetailSchema, read(d.file));
      const index = parseWith(zhVocabIndexSchema, read(`${base}.json`));
      const ex = parseWith(zhVocabExamplesSchema, read(`${base}-e${String(d.part)}.json`));
      if (!detail.ok || !index.ok || !ex.ok) throw new Error(`invalid pack near ${d.file}`);
      expect(ex.value.rows, d.file).toEqual(examplesRows(detail.value.rows, index.value.rows));
      total += ex.value.rows.length;
    }
    expect(total).toBeGreaterThan(22_000);
  });
});

describe("search speed on the largest real pack (PERFORMANCE §3)", () => {
  it("filters 5,636 HSK 7-9 words with precomputed keys in well under 20 ms per keystroke", async () => {
    const { foldQuery, keyMatches, searchKey } = await import("../../05-source/frontend/content/src/zh/text");
    const pack = parseWith(zhVocabIndexSchema, JSON.parse(readFileSync(resolve(PACKS, "vocab-tu_vung_mau-7-9.json"), "utf8")));
    if (!pack.ok) throw new Error("pack invalid");
    const keys = pack.value.rows.map(([, zh, py, hv, mean]) => searchKey([zh, py, mean, hv]));
    const median = (q: string): { ms: number; n: number } => {
      const folded = foldQuery(q);
      const times: number[] = [];
      let n = 0;
      for (let i = 0; i < 5; i += 1) { const t0 = performance.now(); n = keys.filter((k) => keyMatches(k, folded)).length; times.push(performance.now() - t0); }
      return { ms: times.sort((a, b) => a - b)[2] ?? 0, n };
    };
    const runs = ["x", "xu", "xue", "học", "hoc tap", "学"].map(median);
    expect(runs.every((r) => r.n > 0)).toBe(true);
    expect(Math.max(...runs.map((r) => r.ms))).toBeLessThan(20);
  });
});
