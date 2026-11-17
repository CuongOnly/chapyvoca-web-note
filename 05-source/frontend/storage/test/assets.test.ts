/**
 * @file 05-source/frontend/storage/test/assets.test.ts
 * @purpose Kho ảnh (ADR-0020): lưu nguyên tệp (cùng kích thước byte), mã hợp lệ cho MediaRef, từ chối SVG / tệp rỗng / > 10 MB, xoá được
 * @exports -
 * @reuses storage (createMemoryAssetRepo, checkAsset, ASSET_MAX_BYTES)
 * @standards CC-13, SEC-24
 * @change openspec/changes/add-picture-match
 */
import { describe, expect, it } from "vitest";
import { ASSET_MAX_BYTES, checkAsset, createMemoryAssetRepo } from "../src/index";

describe("Asset repo", () => {
  it("keeps the original file and returns a media-safe id", async () => {
    const repo = createMemoryAssetRepo();
    const png = new Blob([new Uint8Array(2048)], { type: "image/png" });
    const r = await repo.put(png);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value).toMatch(/^[A-Za-z0-9_-]{1,64}$/u);
    expect((await repo.get(r.value))?.size).toBe(2048);
    await repo.remove(r.value);
    expect(await repo.get(r.value)).toBeUndefined();
  });

  it("refuses scripts-capable and oversized files", () => {
    expect(checkAsset(new Blob(["<svg/>"], { type: "image/svg+xml" }))).toEqual({ ok: false, error: "type" });
    expect(checkAsset(new Blob([], { type: "image/png" }))).toEqual({ ok: false, error: "empty" });
    expect(checkAsset(new Blob([new Uint8Array(ASSET_MAX_BYTES + 1)], { type: "image/jpeg" }))).toEqual({ ok: false, error: "too_large" });
  });
});
