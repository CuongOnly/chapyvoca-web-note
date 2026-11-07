/**
 * @file 05-source/frontend/app-classroom/src/routes/shared/zh-store.ts
 * @purpose Một bộ nạp gói tiếng Trung cho cả app (bộ nhớ đệm dùng chung giữa trang chủ, Góc học tập, Khu trò chơi) + hook nạp bất đồng bộ có trạng thái (đang tải / lỗi / dữ liệu) và huỷ khi đổi tham số
 * @exports zhPacks, Loadable, useLoad
 * @reuses @classplay/content/zh (createZhPacks)
 * @standards rule 4 (bỏ kết quả cũ khi đổi tham số/huỷ), CC-05 (Result → trạng thái), ADR-0015
 * @change openspec/changes/ui-sunny-shell
 */
import { createZhPacks, type ZhLoadError, type ZhPacks } from "@classplay/content/zh";
import type { Result } from "@classplay/schemas";
import { useEffect, useState } from "react";

let packs: ZhPacks | null = null;

/** Bộ nạp dùng chung (tạo khi cần — không chạy lúc prerender). */
export function zhPacks(): ZhPacks {
  packs ??= createZhPacks();
  return packs;
}

/** Trạng thái một lần nạp. */
export type Loadable<T> = { readonly state: "loading" } | { readonly state: "error"; readonly error: ZhLoadError } | { readonly state: "ready"; readonly value: T };

/** Nạp `load()` mỗi khi `key` đổi; kết quả đến muộn của key cũ bị bỏ. */
export function useLoad<T>(key: string, load: () => Promise<Result<T, ZhLoadError>>): Loadable<T> {
  const [s, setS] = useState<{ readonly key: string; readonly value: Loadable<T> }>({ key, value: { state: "loading" } });
  useEffect(() => {
    let live = true;
    void load().then((r) => { if (live) setS({ key, value: r.ok ? { state: "ready", value: r.value } : { state: "error", error: r.error } }); });
    return () => { live = false; };
  }, [key]); // `load` đổi danh tính mỗi lần vẽ; `key` mô tả đủ tham số
  return s.key === key ? s.value : { state: "loading" };
}
