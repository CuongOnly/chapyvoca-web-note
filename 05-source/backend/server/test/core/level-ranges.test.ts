/**
 * @file 05-source/backend/server/test/core/level-ranges.test.ts
 * @purpose add-kept-levels: dải id "học xong 100%" của một cấp lấy đúng luật trình duyệt (từ vựng bộ mẫu + mẫu câu + ngữ pháp có minId/maxId; bỏ bộ từ khác, gói chi tiết, luyện dịch); manifest thiếu / hỏng → [] (không giữ được = an toàn); đổi manifest → đọc lại
 * @exports -
 * @reuses core/zh/level-ranges
 * @standards CC-13, SEC-04
 * @change openspec/changes/add-kept-levels
 */
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { ZhManifest } from "@classplay/schemas";
import { levelRanges, readLevelRanges } from "../../src/core/zh/level-ranges";

const SHA = "a".repeat(64);
const manifest: ZhManifest = {
  v: 1, totals: { vocab: 3, sentences: 2, grammar: 1, readings: 0 },
  packs: [
    { file: "vocab-tu_vung_mau-3.json", kind: "vocab-index", deck: "tu_vung_mau", level: "3", count: 2, sha256: SHA, minId: 10, maxId: 11 },
    { file: "vocab-luong_tu-3.json", kind: "vocab-index", deck: "luong_tu", level: "3", count: 1, sha256: SHA, minId: 90, maxId: 90 },
    { file: "vocab-tu_vung_mau-3-d0.json", kind: "vocab-detail", deck: "tu_vung_mau", level: "3", part: 0, count: 2, sha256: SHA },
    { file: "sentences-3.json", kind: "sentences", level: "3", count: 2, sha256: SHA, minId: 1, maxId: 2 },
    { file: "grammar-3.json", kind: "grammar", level: "3", count: 1, sha256: SHA, minId: 5, maxId: 5 },
    { file: "practice-sentences-3-0.json", kind: "practice-sentences", level: "3", part: 0, count: 9, sha256: SHA },
    { file: "grammar-4.json", kind: "grammar", level: "4", count: 1, sha256: SHA, minId: 6, maxId: 6 },
  ],
};

describe("levelRanges", () => {
  it("takes the sample vocab deck, sentences and grammar of the level only", () => {
    expect(levelRanges(manifest, "3")).toEqual([
      { kind: "vocab", min: 10, max: 11, count: 2 },
      { kind: "sentence", min: 1, max: 2, count: 2 },
      { kind: "grammar", min: 5, max: 5, count: 1 },
    ]);
    expect(levelRanges(manifest, "6")).toEqual([]);
  });

  it("reads manifest.json from the packs folder and fails closed when it is missing or broken", async () => {
    const dir = await mkdtemp(join(tmpdir(), "kept-"));
    expect(await readLevelRanges(dir, "3")).toEqual([]);
    await writeFile(join(dir, "manifest.json"), JSON.stringify(manifest));
    expect(await readLevelRanges(dir, "4")).toEqual([{ kind: "grammar", min: 6, max: 6, count: 1 }]);
    const changed = { ...manifest, packs: manifest.packs.map((p) => (p.file === "grammar-4.json" ? { ...p, count: 1, minId: 7, maxId: 7 } : p)) };
    await new Promise((r) => setTimeout(r, 20));
    await writeFile(join(dir, "manifest.json"), JSON.stringify(changed));
    expect(await readLevelRanges(dir, "4")).toEqual([{ kind: "grammar", min: 7, max: 7, count: 1 }]); // cập nhật gói không cần khởi động lại
    const bad = await mkdtemp(join(tmpdir(), "kept-bad-"));
    await writeFile(join(bad, "manifest.json"), "{ not json");
    expect(await readLevelRanges(bad, "3")).toEqual([]);
  });
});
