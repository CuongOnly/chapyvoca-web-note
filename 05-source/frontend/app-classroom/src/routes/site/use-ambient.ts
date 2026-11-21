/**
 * @file 05-source/frontend/app-classroom/src/routes/site/use-ambient.ts
 * @purpose Ngân sách chuyển động trang trí của trang công khai: ghi `data-tier` (high/medium/low) lên <html> từ đo máy (low → mọi vòng lặp trang trí đứng yên) và tạm dừng vòng lặp của vùng [data-ambient] khi ra khỏi màn hình (IntersectionObserver)
 * @exports useAmbientBudget
 * @reuses engine-kit (probeTier, readDeviceHints)
 * @standards PERFORMANCE §8 (đường lui tier low), MOTION-MEDIA §9, rule 4 (ngắt observer khi rời trang)
 * @change openspec/changes/ui-sunny-shell
 */
import { detectSoftwareGpu, probeTier, readDeviceHints } from "@classplay/engine-kit";
import { useEffect, type RefObject } from "react";

/** Gắn tier + dừng vòng lặp ngoài màn hình cho mọi [data-ambient] bên trong `root`. */
export function useAmbientBudget(root: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    document.documentElement.dataset["tier"] = probeTier({ ...readDeviceHints(), softwareGpu: detectSoftwareGpu() }); // không GPU → low (tắt kính mờ + nền lớn: hết giật khi cuộn)
    const host = root.current;
    if (!host || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) e.target.toggleAttribute("data-offscreen", !e.isIntersecting);
    });
    for (const el of host.querySelectorAll("[data-ambient]")) io.observe(el);
    return () => { io.disconnect(); };
  }, [root]);
}
