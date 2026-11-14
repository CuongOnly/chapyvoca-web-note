/**
 * @file 05-source/frontend/app-classroom/src/routes/site/site-icons.tsx
 * @purpose Biểu tượng SVG nội tuyến của trang công khai (nét tròn, màu theo currentColor — không phụ thuộc thư viện icon) + chữ G nhiều màu của Google; trang trí: aria-hidden
 * @exports Icon, GoogleMark
 * @reuses site-nav (SiteIcon)
 * @standards rule 11 (không thêm thư viện), rule 8 (không chỉ dựa màu: luôn kèm chữ), PERFORMANCE §8
 * @change openspec/changes/add-google-account-linking
 */
import type { ReactNode } from "react";
import type { SiteIcon } from "./site-nav";

const PATHS: ReadonlyMap<SiteIcon, string> = new Map<SiteIcon, string>([
  ["home", "M3 11.5 12 4l9 7.5M6 10v9.5h4.5V15h3v4.5H18V10"],
  ["game", "M7 9h10a4 4 0 0 1 4 4v1.5a3 3 0 0 1-5.4 1.8L14.5 15h-5l-1.1 1.3A3 3 0 0 1 3 14.5V13a4 4 0 0 1 4-4Zm1 2.5v3m-1.5-1.5h3M15.5 12.5h.01M17.5 14h.01"],
  ["book", "M4 5.5C6.5 4 9.5 4 12 5.5 14.5 4 17.5 4 20 5.5v13c-2.5-1.5-5.5-1.5-8 0-2.5-1.5-5.5-1.5-8 0v-13ZM12 5.5v13"],
  ["map", "M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4Zm0 0v14m6-12v14"],
  ["review", "M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4v4h4M12 8v4.5l3 1.8"],
  ["class", "M3 8.5 12 4l9 4.5-9 4.5-9-4.5Zm4 2.3v4.7c1.5 1.3 3.2 2 5 2s3.5-.7 5-2v-4.7M21 8.5v5"],
  ["calendar", "M5 6.5h14v13H5v-13Zm0 4h14M9 4v4m6-4v4m-6 6.5 2 2 4-4"],
  ["briefcase", "M4 8.5h16v10H4v-10Zm5 0V6.5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6.5v2M4 13h16"],
  ["trophy", "M8 4h8v4a4 4 0 0 1-8 0V4Zm0 1.5H5V7a3 3 0 0 0 3 3m8-4.5h3V7a3 3 0 0 1-3 3m-4 2v4m-3.5 4h7l-.7-4H9.2l-.7 4Z"],
  ["star", "m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5Z"],
  ["chat", "M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H11l-4.5 3.5v-3.5h0a2 2 0 0 1-2-2v-8Z"],
  ["speak", "M4 9.5h3.5L12 5.5v13l-4.5-4H4v-5Zm11 0a3.5 3.5 0 0 1 0 5m2.5-8a7 7 0 0 1 0 11"],
]);

/** Một biểu tượng (24×24, nét 2px). */
export function Icon({ name, size = 24 }: { readonly name: SiteIcon; readonly size?: number }): ReactNode {
  return (
    <svg className="site-icon" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={PATHS.get(name) ?? ""} fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Logo chữ G nhiều màu (vẽ tay, theo hướng dẫn nút Google). */
export function GoogleMark({ size = 22 }: { readonly size?: number }): ReactNode {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true" focusable="false" className="ac-g">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.5 5.8c4.4-4 6.8-10 6.8-17.2z" />
      <path fill="#FBBC05" d="M10.6 28.6A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.6l-7.9-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.7l8-6.1z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.2 0-11.5-4.2-13.4-9.9l-8 6.1C6.6 42.6 14.6 48 24 48z" />
    </svg>
  );
}
