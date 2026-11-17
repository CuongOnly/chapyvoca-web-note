/**
 * @file 05-source/frontend/app-classroom/src/routes/site/use-seo.ts
 * @purpose Cập nhật <head> (tiêu đề, mô tả, canonical, Open Graph, JSON-LD, noindex trang cá nhân) khi đổi trang hoặc quản trị đổi cài đặt "seo.*" — module SEO nạp lười (chunk zone-seo, ngoài khung chính), chạy sau khi trang vẽ xong
 * @exports useSeo
 * @reuses app/seo (applySeo, seoFor — nạp lười)
 * @standards PERFORMANCE §3 (ngoài shell), SEO (Google chạy JS: thấy tiêu đề/mô tả đúng từng trang)
 * @change openspec/changes/add-seo-admin
 */
import { useEffect, useMemo } from "react";

/** Đồng bộ <head> với đường dẫn + cài đặt SEO. */
export function useSeo(path: string, settings: Readonly<Record<string, unknown>>): void {
  const entries = Object.entries(settings).filter(([k]) => k.startsWith("seo."));
  const key = JSON.stringify(entries);
  const seo = useMemo(() => Object.fromEntries(entries), [key]); // `key` mô tả đủ nội dung
  useEffect(() => {
    let live = true;
    void import("../../app/seo").then((m) => { if (live) m.applySeo(m.seoFor(path, seo)); }, () => undefined);
    return () => { live = false; };
  }, [path, seo]);
}
