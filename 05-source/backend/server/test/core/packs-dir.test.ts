/**
 * @file 05-source/backend/server/test/core/packs-dir.test.ts
 * @purpose Thư mục gói tiếng Trung mặc định đúng cả khi chạy từ mã nguồn (src/core/config) lẫn bản build (dist/main.js) — bản build từng tìm ra ngoài repo → mọi gói HSK 3+ trả 404
 * @exports -
 * @reuses core/config/load-config (defaultPacksDir)
 * @standards CC-13
 * @change openspec/changes/fix-speech-listen
 */
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { defaultPacksDir } from "../../src/core/config/load-config";

const server = resolve(import.meta.dirname, "../..");
const want = resolve(server, "../../frontend/app-classroom/public/packs/zh");

describe("Default Chinese packs folder", () => {
  it("is the same real folder from the source file and from the built dist/main.js", () => {
    expect(existsSync(want)).toBe(true);
    expect(defaultPacksDir(join(server, "src", "core", "config", "load-config.ts"))).toBe(want);
    expect(defaultPacksDir(join(server, "dist", "main.js"))).toBe(want);
    expect(existsSync(join(defaultPacksDir(join(server, "dist", "main.js")), "grammar-3.json"))).toBe(true);
  });
});
