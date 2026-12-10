/**
 * @file 05-source/frontend/app-classroom/src/routes/shared/consent-check.tsx
 * @purpose Ô đồng ý tự nguyện (mặc định bỏ trống, KHÔNG tick sẵn) theo Luật BVDLCN 91/2025/QH15 trước khi đăng nhập Google
 * @exports ConsentCheck
 * @reuses app/shell-context, routes/site/site-link
 * @standards SEC-01, WCAG (label lớn, chạm ≥ 44 px), MOB
 * @change openspec/changes/add-legal-pages
 */
import type { ReactNode } from "react";
import { useT } from "../../app/shell-context";
import { SiteLink } from "../site/site-link";

/** Ô tích chọn đồng ý Chính sách bảo mật & Điều khoản (mặc định chưa chọn). */
export function ConsentCheck({ checked, onChange, id }: { readonly checked: boolean; readonly onChange: (next: boolean) => void; readonly id: string }): ReactNode {
  const t = useT();
  return (
    <label className="lg-consent" htmlFor={id}>
      <input id={id} type="checkbox" checked={checked} onChange={(e) => { onChange(e.target.checked); }} data-testid={`${id}-box`} />
      <span>
        {t("consent.agreePrefix")}{" "}
        <SiteLink href="/chinh-sach-bao-mat">{t("site.nav.privacy")}</SiteLink>{" "}
        {t("consent.and")}{" "}
        <SiteLink href="/dieu-khoan">{t("site.nav.terms")}</SiteLink>
        {t("consent.agreeSuffix")}
      </span>
    </label>
  );
}
