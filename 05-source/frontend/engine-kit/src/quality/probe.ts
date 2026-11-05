/**
 * @file 05-source/frontend/engine-kit/src/quality/probe.ts
 * @purpose Đoán tier ban đầu từ gợi ý thiết bị (số nhân, RAM, độ phân giải); governor tinh chỉnh tiếp khi chạy
 * @exports DeviceHints, probeTier, readDeviceHints
 * @reuses -
 * @standards ALG-13, PERFORMANCE §2
 * @change openspec/changes/engine-core
 */
import type { QualityTier } from "@classplay/contracts";

/** Gợi ý thiết bị (trình duyệt có thể không cung cấp cores/memory). */
export interface DeviceHints { readonly cores?: number; readonly memoryGb?: number; readonly width: number; readonly dpr: number }

const LOW_CORES = 2;
const HIGH_CORES = 8;
const LOW_MEMORY = 2;
const HIGH_MEMORY = 8;
const HIGH_PIXELS = 3_000_000;

/** Tier ban đầu: máy yếu → low, mạnh rõ ràng → high, còn lại medium. */
export function probeTier(env: DeviceHints): QualityTier {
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
