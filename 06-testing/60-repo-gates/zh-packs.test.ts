// @purpose Gói nội dung tiếng Trung: bộ dựng thuần (cấp HSK chuẩn hoá, khúc 500 từ, cùng đầu vào → cùng byte) + gói thật trong public/packs/zh (tổng số khớp bản xuất SyncLearn, sha256 khớp, mọi tệp qua Zod).
// @standards ADR-0015, SEC-07
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  parseWith, zhGrammarPackSchema, zhManifestSchema, zhReadingPackSchema, zhSentencePackSchema, zhVocabDetailSchema, zhVocabIndexSchema,
} from "../../05-source/shared/schemas/src/index";
import { describe, expect, it } from "vitest";
import { buildPacks, DETAIL_CHUNK, levelOf } from "../../00-bootstrap/30-tools/content/zh-packs-lib.mjs";

const PACKS = resolve(import.meta.dirname, "../../05-source/frontend/app-classroom/public/packs/zh");
const SCHEMAS = { "vocab-index": zhVocabIndexSchema, "vocab-detail": zhVocabDetailSchema, sentences: zhSentencePackSchema, grammar: zhGrammarPackSchema, readings: zhReadingPackSchema } as const;
const isKind = (k: string): k is keyof typeof SCHEMAS => k in SCHEMAS;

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
    expect(a.files.map((f) => f.file)).toEqual(["vocab-tu_vung_mau-7-9.json", "vocab-tu_vung_mau-7-9-d0.json", "vocab-tu_vung_mau-7-9-d1.json", "readings.json"]);
    expect(a.files.map((f) => f.json)).toEqual(b.files.map((f) => f.json));
    expect(a.manifest.totals.vocab).toBe(DETAIL_CHUNK + 3);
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
      if (!isKind(p.kind)) throw new Error(p.kind);
      const schema: { safeParse: (v: unknown) => { success: boolean } } = SCHEMAS[p.kind];
      expect(schema.safeParse(JSON.parse(text)).success, p.file).toBe(true);
    }
  });
});
