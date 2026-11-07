/**
 * @file 05-source/frontend/app-classroom/src/routes/site/site-link.tsx
 * @purpose Liên kết nội bộ: thẻ <a href> thật (máy tìm kiếm + mở tab mới vẫn chạy) nhưng bấm thường thì chuyển trang không tải lại (navigate); đánh dấu trang hiện tại
 * @exports SiteLink, isCurrent
 * @reuses app/router (navigate, usePath)
 * @standards SEO (liên kết thật), WCAG aria-current, rule 11 (không thư viện router)
 * @change openspec/changes/ui-sunny-shell
 */
import type { MouseEvent, ReactNode } from "react";
import { navigate, usePath } from "../../app/router";

/** Đường dẫn `href` có phải trang đang mở (trang chủ chỉ khớp đúng "/")? */
export function isCurrent(href: string, path: string): boolean {
  return href === "/" ? path === "/" : path === href || path.startsWith(href + "/");
}

/** Bấm thường (không Ctrl/Cmd/Shift, chuột trái) → chuyển trong app. */
function onClick(e: MouseEvent<HTMLAnchorElement>, href: string): void {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  navigate(href);
}

/** Liên kết nội bộ. */
export function SiteLink(props: { readonly href: string; readonly className?: string; readonly children: ReactNode; readonly testId?: string; readonly label?: string }): ReactNode {
  const path = usePath();
  const current = isCurrent(props.href, path);
  return (
    <a href={props.href} className={props.className} aria-current={current ? "page" : undefined} aria-label={props.label} data-testid={props.testId}
      onClick={(e) => { onClick(e, props.href); }}>
      {props.children}
    </a>
  );
}
