/**
 * @file 05-source/frontend/app-classroom/src/routes/legal/legal-page.tsx
 * @purpose Hiển thị 2 trang pháp lý công khai (/chinh-sach-bao-mat, /dieu-khoan) theo mô hình miễn phí không thu tiền (giống sotaygiaothong.io.vn), kèm đầu mối liên hệ cấu hình từ /admin nhóm legal
 * @exports PrivacyPage, TermsPage
 * @reuses site/{site-layout, site-link}, app/site-settings-context, legal-content
 * @standards WCAG, MOB, SEO (prerender tĩnh), SEC-01
 * @change openspec/changes/add-legal-pages
 */
import type { ReactNode } from "react";
import { useSiteSettings } from "../../app/site-settings-context";
import { SiteLayout } from "../site/site-layout";
import { SiteLink } from "../site/site-link";
import { LEGAL_DOCS, type LegalDoc } from "./legal-content";
import "./legal.css";

/** Đọc chuỗi cài đặt an toàn (tránh object-injection). */
const textOf = (map: ReadonlyMap<string, unknown>, key: string): string => {
  const v = map.get(key);
  return typeof v === "string" ? v.trim() : "";
};

/** Khối thông tin liên hệ & đầu mối bảo vệ dữ liệu cá nhân. */
function OwnerContactBox(): ReactNode {
  const map = new Map<string, unknown>(Object.entries(useSiteSettings()));
  const all: readonly (readonly [string, string])[] = [
    ["Cổng tài liệu", textOf(map, "legal.ownerName") || "ChapyVoca (https://chapyvoca.io.vn/)"],
    ["Email hỗ trợ & đầu mối BVDLCN", textOf(map, "legal.email") || "gaoden1411@gmail.com"],
    ["Điện thoại hỗ trợ", textOf(map, "legal.phone")],
    ["Địa chỉ liên hệ", textOf(map, "legal.address")],
    ["Thời gian phản hồi yêu cầu dữ liệu", "Tức thì (tự tải JSON tại /ca-nhan) hoặc tối đa 02 ngày làm việc qua email"],
  ];
  const rows = all.filter(([, val]) => val !== "");
  return (
    <section className="lg-owner" aria-labelledby="lg-owner-h">
      <h2 id="lg-owner-h">Thông tin liên hệ &amp; đầu mối bảo vệ dữ liệu</h2>
      <dl className="lg-owner__list">
        {rows.map(([label, val]) => <div key={label} className="lg-owner__row"><dt>{label}</dt><dd>{val}</dd></div>)}
      </dl>
      <p className="lg-owner__note">Bạn cũng có thể gửi góp ý hoặc yêu cầu hỗ trợ tại trang <SiteLink href="/hoi-dap">Hỏi đáp (/hoi-dap)</SiteLink>.</p>
    </section>
  );
}

/** Khung hiển thị một tài liệu pháp lý. */
function LegalView({ kind }: { readonly kind: LegalDoc["kind"] }): ReactNode {
  const doc = kind === "privacy" ? LEGAL_DOCS.privacy : LEGAL_DOCS.terms;
  return (
    <SiteLayout testId={`legal-${kind}`}>
      <article className="lg-doc" aria-labelledby="lg-doc-title">
        <header className="lg-doc__head">
          <h1 id="lg-doc-title" className="lg-doc__title">{doc.title}</h1>
          <p className="lg-doc__meta">Cập nhật lần cuối: {doc.updated} · Áp dụng cho chapyvoca.io.vn</p>
          <p className="lg-doc__intro">{doc.intro}</p>
        </header>
        {doc.sections.map((s) => (
          <section key={s.heading} className="lg-doc__sec">
            <h2>{s.heading}</h2>
            {s.paragraphs.map((p) => <p key={p}>{p}</p>)}
            {s.items && <ul>{s.items.map((it) => <li key={it}>{it}</li>)}</ul>}
          </section>
        ))}
        <OwnerContactBox />
        <nav className="lg-doc__nav" aria-label="Các văn bản pháp lý">
          <SiteLink href="/chinh-sach-bao-mat">Chính sách bảo vệ dữ liệu cá nhân</SiteLink>
          <SiteLink href="/dieu-khoan">Điều khoản sử dụng</SiteLink>
        </nav>
      </article>
    </SiteLayout>
  );
}

/** Trang Chính sách bảo vệ dữ liệu cá nhân (/chinh-sach-bao-mat). */
export function PrivacyPage(): ReactNode { return <LegalView kind="privacy" />; }

/** Trang Điều khoản sử dụng & Phạm vi cung cấp (/dieu-khoan). */
export function TermsPage(): ReactNode { return <LegalView kind="terms" />; }
