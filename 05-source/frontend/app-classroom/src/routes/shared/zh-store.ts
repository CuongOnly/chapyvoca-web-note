/**
 * @file 05-source/frontend/app-classroom/src/routes/shared/zh-store.ts
 * @purpose Một bộ nạp gói tiếng Trung cho cả app (bộ nhớ đệm dùng chung giữa trang chủ, Góc học tập, Khu trò chơi) + hook nạp bất đồng bộ có trạng thái (đang tải / lỗi / dữ liệu) và huỷ khi đổi tham số; gói HSK 3+ tải qua máy chủ (/api/learn/packs, kèm phiên đăng nhập — đủ gói hoặc bản xem trước), đổi trạng thái mở khoá → bỏ bộ đệm + nạp lại
 * @exports zhPacks, Loadable, useLoad
 * @reuses @classplay/content/zh (createZhPacks, ZH_PACK_BASE), @classplay/domain (isLockedFile), pack-unlock (onUnlockChange)
 * @standards rule 4 (bỏ kết quả cũ khi đổi tham số/huỷ), CC-05 (Result → trạng thái), ADR-0015
 * @change openspec/changes/ui-sunny-shell
 */
import { createZhPacks, ZH_PACK_BASE, type ZhFetch, type ZhLoadError, type ZhPacks } from "@classplay/content/zh";
import { isLockedFile } from "@classplay/domain";
import type { Result } from "@classplay/schemas";
import { useEffect, useState, useSyncExternalStore } from "react";
import { onUnlockChange } from "./pack-unlock";

let packs: ZhPacks | null = null;
let epoch = 0;
const epochListeners = new Set<() => void>();
const subscribeEpoch = (l: () => void): (() => void) => { epochListeners.add(l); return () => { epochListeners.delete(l); }; };

/** Tệp chỉ mục từ vựng / ngữ pháp có thể có bản sửa của quản trị (CMS Nội dung HSK). */
const mayHaveEdits = (file: string): boolean => file.startsWith("vocab-") || file.startsWith("grammar-");
/** Tệp chi tiết / ví dụ của khúc "ảo" (ZH_ADDED_PART) — từ quản trị thêm tay. */
const ADDED_PART_FILE = /^vocab-.+-[de]9999\.json$/u; // 9999 = ZH_ADDED_PART (@classplay/schemas; test pack-edits ghim)

/** Gói HSK 3+ → máy chủ (cookie phiên; bỏ cờ preview trước khi kiểm bằng schema gói); gói khác → tệp tĩnh. Tệp từ vựng / ngữ pháp → áp bản sửa của quản trị (nạp lười pack-edits). */
const gatedFetch: ZhFetch = async (url) => {
  const file = url.startsWith(ZH_PACK_BASE) ? url.slice(ZH_PACK_BASE.length) : "";
  if (ADDED_PART_FILE.test(file)) { // khúc "ảo" của từ quản trị thêm tay: không có tệp tĩnh → dựng từ bản sửa (không gọi mạng tĩnh)
    const made = await import("./pack-edits").then((m) => m.withPackEdits(file, null));
    return new Response(JSON.stringify(made), { headers: { "content-type": "application/json" } });
  }
  const locked = isLockedFile(file);
  if (!locked && !mayHaveEdits(file)) return fetch(url);
  const res = locked ? await fetch("/api/learn/packs/" + encodeURIComponent(file), { credentials: "include" }) : await fetch(url);
  if (!res.ok) return res;
  const raw: unknown = await res.json();
  const body = mayHaveEdits(file) ? await import("./pack-edits").then((m) => m.withPackEdits(file, raw)) : raw;
  const pack = typeof body === "object" && body !== null ? Object.fromEntries(Object.entries(body).filter(([k]) => k !== "preview")) : body;
  return new Response(JSON.stringify(pack), { headers: { "content-type": "application/json" } });
};

onUnlockChange(() => { packs = null; epoch += 1; for (const l of epochListeners) l(); }); // vừa mở khoá / khoá lại → nạp lại gói

/** Bộ nạp dùng chung (tạo khi cần — không chạy lúc prerender). */
export function zhPacks(): ZhPacks {
  packs ??= createZhPacks(gatedFetch);
  return packs;
}

/** Trạng thái một lần nạp. */
export type Loadable<T> = { readonly state: "loading" } | { readonly state: "error"; readonly error: ZhLoadError } | { readonly state: "ready"; readonly value: T };

/** Nạp `load()` mỗi khi `key` đổi; kết quả đến muộn của key cũ bị bỏ. */
export function useLoad<T>(key: string, load: () => Promise<Result<T, ZhLoadError>>): Loadable<T> {
  const e = useSyncExternalStore(subscribeEpoch, () => epoch, () => 0);
  const k = key + "#" + String(e);
  const [s, setS] = useState<{ readonly key: string; readonly value: Loadable<T> }>({ key: k, value: { state: "loading" } });
  useEffect(() => {
    let live = true;
    void load().then((r) => { if (live) setS({ key: k, value: r.ok ? { state: "ready", value: r.value } : { state: "error", error: r.error } }); });
    return () => { live = false; };
  }, [k]); // `load` đổi danh tính mỗi lần vẽ; `key` + lượt mở khoá mô tả đủ tham số
  return s.key === k ? s.value : { state: "loading" };
}
