/**
 * @file 05-source/frontend/app-classroom/src/routes/site/site-nav.ts
 * @purpose Mô hình điều hướng duy nhất của trang công khai (đầu trang, thanh trái máy tính bảng, thanh dưới điện thoại, chân trang, sơ đồ trang dùng chung): đường dẫn, khoá chữ, biểu tượng
 * @exports SiteIcon, NavItem, NAV_MAIN, NAV_GAMES, NAV_LEARN, NAV_MOBILE, NAV_SITEMAP
 * @reuses -
 * @standards CC-01 (một nguồn), rule 7 (chữ qua khoá i18n), ADR-0015
 * @change openspec/changes/ui-sunny-shell
 */

/** Tên biểu tượng SVG (site-icons). */
export type SiteIcon = "home" | "game" | "book" | "map" | "review" | "class" | "calendar" | "star" | "chat" | "speak" | "trophy" | "briefcase";

/** Một mục điều hướng. */
export interface NavItem { readonly href: string; readonly key: string; readonly icon: SiteIcon }

/** Trò chơi (menu "Khu trò chơi"). */
export const NAV_GAMES: readonly NavItem[] = [
  { href: "/tro-choi", key: "site.nav.wordGames", icon: "game" },
  { href: "/lop-hoc", key: "site.nav.classGames", icon: "class" },
];

/** Các góc học (sơ đồ trang + bản đồ). */
export const NAV_LEARN: readonly NavItem[] = [
  { href: "/hoc/tu-vung", key: "site.learn.vocab", icon: "book" },
  { href: "/hoc/ngu-phap", key: "site.learn.grammar", icon: "book" },
  { href: "/hoc/ly-hop", key: "site.learn.separable", icon: "book" },
  { href: "/hoc/luong-tu", key: "site.learn.measure", icon: "book" },
  { href: "/hoc/thuong-mai", key: "site.learn.business", icon: "book" },
  { href: "/hoc/mau-cau", key: "site.learn.sentences", icon: "chat" },
  { href: "/hoc/luyen-noi", key: "site.learn.speaking", icon: "speak" },
  { href: "/luyen-dich", key: "site.learn.translate", icon: "chat" },
  { href: "/hoc/doc", key: "site.learn.reading", icon: "book" },
  { href: "/nghe-nghiep", key: "site.nav.careers", icon: "briefcase" },
];

/** Menu chính (đầu trang + thanh trái): Trang chủ → Góc học tập → Luyện dịch → Khu trò chơi → Ôn tập → Thi đua. */
export const NAV_MAIN: readonly NavItem[] = [
  { href: "/", key: "site.nav.home", icon: "home" },
  { href: "/hoc", key: "site.nav.learn", icon: "book" },
  { href: "/luyen-dich", key: "site.nav.translate", icon: "chat" },
  { href: "/tro-choi", key: "site.nav.games", icon: "game" },
  { href: "/on-tap", key: "site.nav.review", icon: "review" },
  { href: "/thi-dua", key: "site.nav.league", icon: "trophy" },
];

/** Thanh dưới điện thoại: 2 mục · nút giữa (Ôn tập) · 2 mục. */
export const NAV_MOBILE: { readonly left: readonly NavItem[]; readonly center: NavItem; readonly right: readonly NavItem[] } = {
  left: [{ href: "/", key: "site.nav.home", icon: "home" }, { href: "/hoc", key: "site.nav.learnShort", icon: "book" }],
  center: { href: "/on-tap", key: "site.nav.review", icon: "review" },
  right: [{ href: "/tro-choi", key: "site.nav.gamesShort", icon: "game" }, { href: "/lop-hoc", key: "site.nav.classShort", icon: "class" }],
};

/** Cột của sơ đồ trang (chân trang + /so-do-trang). */
export const NAV_SITEMAP: readonly { readonly key: string; readonly items: readonly NavItem[] }[] = [
  { key: "site.nav.home", items: [{ href: "/", key: "site.nav.home", icon: "home" }, { href: "/on-tap", key: "site.nav.review", icon: "review" }, { href: "/lich-hoc", key: "site.nav.schedule", icon: "calendar" }, { href: "/ca-nhan", key: "account.title", icon: "star" }, { href: "/mua-goi", key: "checkout.title", icon: "star" }, { href: "/thi-dua", key: "site.nav.league", icon: "trophy" }, { href: "/hoi-dap", key: "support.title", icon: "chat" }] },
  { key: "site.nav.games", items: NAV_GAMES },
  { key: "site.nav.learn", items: NAV_LEARN },
];
