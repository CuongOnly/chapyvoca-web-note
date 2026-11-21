/**
 * @file 05-source/frontend/engine-kit/src/quality/probe.ts
 * @purpose Đoán tier ban đầu từ gợi ý thiết bị (số nhân, RAM, độ phân giải); governor tinh chỉnh tiếp khi chạy
 * @exports DeviceHints, probeTier, readDeviceHints, detectSoftwareGpu
 * @reuses -
 * @standards ALG-13, PERFORMANCE §2
 * @change openspec/changes/engine-core
 */
import type { QualityTier } from "@classplay/contracts";

/** Gợi ý thiết bị (trình duyệt có thể không cung cấp cores/memory). `softwareGpu` = trình duyệt vẽ bằng CPU (tắt tăng tốc phần cứng / GPU bị chặn). */
export interface DeviceHints { readonly cores?: number; readonly memoryGb?: number; readonly width: number; readonly dpr: number; readonly softwareGpu?: boolean }

/** Bộ vẽ WebGL phần mềm (Chrome/Edge khi tắt tăng tốc phần cứng, Linux không driver, Windows không driver GPU). */
const SOFTWARE_GL = /swiftshader|llvmpipe|softpipe|software|basic render/iu;

/** Phần WebGL cần để đọc tên bộ vẽ (thay được bằng bản giả khi test). */
export interface GlProbe { readonly RENDERER: number; getExtension(name: string): unknown; getParameter(p: number): unknown }

/** Ngữ cảnh WebGL thật: undefined = môi trường không có WebGL (jsdom, Node — không biết), null = có WebGL nhưng không tạo được (GPU bị chặn). */
function browserGl(): GlProbe | null | undefined {
  if (typeof WebGLRenderingContext === "undefined" || typeof document === "undefined") return undefined;
  return document.createElement("canvas").getContext("webgl");
}

/** Số trong phần mở rộng WebGL (vd. UNMASKED_RENDERER_WEBGL). */
const constOf = (ext: unknown, key: string): number | null => {
  if (typeof ext !== "object" || ext === null || !(key in ext)) return null;
  const v: unknown = Reflect.get(ext, key);
  return typeof v === "number" ? v : null;
};

/** Trình duyệt đang vẽ bằng phần mềm (SwiftShader, llvmpipe, "Microsoft Basic Render Driver"…)? Không có WebGL → false (không hạ cấp khi không biết). */
export function detectSoftwareGpu(create: () => GlProbe | null | undefined = browserGl): boolean {
  try {
    const gl = create();
    if (gl === undefined) return false;
    if (gl === null) return true;
    const unmasked = constOf(gl.getExtension("WEBGL_debug_renderer_info"), "UNMASKED_RENDERER_WEBGL");
    const renderer = String(gl.getParameter(unmasked ?? gl.RENDERER));
    const lose: unknown = gl.getExtension("WEBGL_lose_context");
    if (typeof lose === "object" && lose !== null && "loseContext" in lose && typeof lose.loseContext === "function") lose.loseContext.call(lose); // trả ngữ cảnh ngay
    return SOFTWARE_GL.test(renderer);
  } catch {
    return false;
  }
}

const LOW_CORES = 2;
const HIGH_CORES = 8;
const LOW_MEMORY = 2;
const HIGH_MEMORY = 8;
const HIGH_PIXELS = 3_000_000;

/** Tier ban đầu: máy yếu → low, mạnh rõ ràng → high, còn lại medium. */
export function probeTier(env: DeviceHints): QualityTier {
  if (env.softwareGpu === true) return "low"; // vẽ bằng CPU: mọi hiệu ứng nặng (kính mờ, nền lớn, vòng lặp trang trí) làm giật khi cuộn
  const cores = env.cores ?? 4;
  const memory = env.memoryGb ?? 4;
  if (cores <= LOW_CORES || memory <= LOW_MEMORY) return "low";
  const pixels = env.width * env.dpr * env.width * env.dpr * (9 / 16);
  if (cores >= HIGH_CORES && memory >= HIGH_MEMORY && pixels >= HIGH_PIXELS) return "high";
  return "medium";
}

/** Đọc gợi ý từ trình duyệt hiện tại. */
export function readDeviceHints(nav: Navigator & { readonly deviceMemory?: number } = navigator): DeviceHints {
  return {
    cores: nav.hardwareConcurrency,
    ...(nav.deviceMemory === undefined ? {} : { memoryGb: nav.deviceMemory }),
    width: screen.width,
    dpr: devicePixelRatio,
  };
}
