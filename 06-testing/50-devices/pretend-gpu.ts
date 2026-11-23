// @purpose Test helper: Chromium chạy ngầm vẽ bằng SwiftShader (phần mềm) → trang tự xếp tier "low" (tắt kính mờ, con trỏ sinh động, vòng lặp trang trí — engine-kit detectSoftwareGpu). Test về các hiệu ứng đó gọi pretendGpu(page) để trang thấy một GPU thật.
// @exports pretendGpu
// @standards CC-13, PERFORMANCE §8
import type { Page } from "@playwright/test";

/** Trả tên bộ vẽ phần cứng cho WEBGL_debug_renderer_info (UNMASKED_RENDERER_WEBGL = 0x9246) trước khi trang chạy. */
export async function pretendGpu(page: Page): Promise<void> {
  await page.addInitScript(`(() => {
    const UNMASKED_RENDERER = 0x9246;
    const real = WebGLRenderingContext.prototype.getParameter;
    WebGLRenderingContext.prototype.getParameter = function (p) { return p === UNMASKED_RENDERER ? "ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11 vs_5_0 ps_5_0)" : real.call(this, p); };
  })()`);
}
