/**
 * @file 05-source/frontend/engine-kit/src/motion/easings.ts
 * @purpose Token chuyển động (sinh từ tokens.json) + kiểm tra giảm chuyển động (data-motion="reduced" hoặc prefers-reduced-motion)
 * @exports DURATION, EASE, motionReduced
 * @reuses motion/tokens.generated (pnpm tokens:build)
 * @standards DESIGN-SYSTEM §5, rule 8 (yên tĩnh/giảm chuyển động luôn thắng)
 * @change openspec/changes/engine-core
 */
export { DURATION, EASE } from "./tokens.generated";

/** Đúng khi phải bỏ chuyển động: giáo viên bật yên tĩnh (data-motion="reduced") hoặc hệ điều hành yêu cầu giảm chuyển động. */
export function motionReduced(root: HTMLElement = document.documentElement): boolean {
  if (root.closest("[data-motion='reduced']") || document.documentElement.getAttribute("data-motion") === "reduced") return true;
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}
