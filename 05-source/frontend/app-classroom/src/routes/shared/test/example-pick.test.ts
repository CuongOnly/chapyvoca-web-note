/**
 * @file 05-source/frontend/app-classroom/src/routes/shared/test/example-pick.test.ts
 * @purpose Ví dụ thay nhau ngẫu nhiên: chỉ số luôn trong dải, cửa sổ quay vòng đủ N câu không trùng, danh sách ngắn trả nguyên, rỗng → null
 * @exports -
 * @reuses shared/example-pick
 * @standards CC-01
 * @change openspec/changes/add-workbook-examples
 */
import { describe, expect, it } from "vitest";
import { pickOne, randomIndex, windowOf } from "../example-pick";

describe("example rotation", () => {
  it("keeps random indexes in range", () => {
    expect(randomIndex(5, () => 0)).toBe(0);
    expect(randomIndex(5, () => 0.9999999)).toBe(4);
    expect(randomIndex(0)).toBe(0);
    for (let i = 0; i < 50; i += 1) expect(randomIndex(7)).toBeLessThan(7);
  });

  it("rotates a wrapping window of distinct items", () => {
    const list = ["a", "b", "c", "d", "e"];
    expect(windowOf(list, 3, 3)).toEqual(["d", "e", "a"]);
    expect(windowOf(list, 6, 3)).toEqual(["b", "c", "d"]);
    expect(windowOf(["a", "b"], 1, 3)).toEqual(["a", "b"]);
  });

  it("picks one item or null", () => {
    expect(pickOne(["x", "y"], () => 0.6)).toBe("y");
    expect(pickOne([])).toBeNull();
  });
});
