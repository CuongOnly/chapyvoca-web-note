/**
 * @file 06-testing/60-repo-gates/zh-careers.test.ts
 * @purpose Gói "Học theo nghề nghiệp" trong public/packs/zh/careers đúng schema: chỉ mục hợp lệ, mỗi nghề có bài thì có tệp gói cùng mã và đủ bài khai báo, bài có ≥ 4 từ (để luyện tập) — chạy lại mỗi khi chủ dự án thêm dữ liệu
 * @exports -
 * @reuses schemas (careerIndexSchema, careerPackSchema)
 * @standards SEC-24 (gói là DATA, kiểm schema), CC-13
 * @change openspec/changes/add-careers
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { careerIndexSchema, careerPackSchema } from "../../05-source/shared/schemas/src/zh/career-pack.schema";
import { ROOT } from "./run-tool";

const DIR = join(ROOT, "05-source/frontend/app-classroom/public/packs/zh/careers");
const read = (name: string): unknown => JSON.parse(readFileSync(join(DIR, name), "utf8"));

describe("career packs", () => {
  it("the index and every listed lesson are valid", () => {
    const index = careerIndexSchema.parse(read("index.json"));
    expect(new Set(index.items.map((c) => c.id)).size).toBe(index.items.length);
    for (const c of index.items.filter((x) => x.lessons.length > 0)) {
      expect(existsSync(join(DIR, `${c.id}.json`))).toBe(true);
      const pack = careerPackSchema.parse(read(`${c.id}.json`));
      expect(pack.id).toBe(c.id);
      for (const l of c.lessons) {
        const full = pack.lessons.find((x) => x.id === l.id);
        expect(full, `${c.id}/${l.id}`).toBeDefined();
        expect(full?.vocab.length ?? 0).toBeGreaterThanOrEqual(4);
      }
    }
  });
});
