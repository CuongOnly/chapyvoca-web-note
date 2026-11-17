/**
 * @file 05-source/frontend/app-classroom/src/features/delight/test/chapy-pose-palette.test.ts
 * @purpose Kiểm tra ảnh tư thế Chapy giữ màu lông khi được dùng độc lập
 * @exports -
 * @reuses public/mascot/chapy/pose-study.svg, pose-eat.svg
 * @standards CC-01, rule 5
 * @change openspec/changes/update-home-chapy-art
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("Standalone Chapy pose images preserve brand colors", () => {
  it.each(["pose-study.svg", "pose-eat.svg"])("%s uses the mascot palette fallback", (pose) => {
    const svg = readFileSync(new URL(`../../../../public/mascot/chapy/${pose}`, import.meta.url), "utf8");

    expect(svg).toContain("var(--capy-coat, #F3BE86)");
    expect(svg).toContain("var(--capy-outline, #3D2516)");
    expect(svg).not.toMatch(/var\(--capy-[\w-]+\)/);
  });
});
