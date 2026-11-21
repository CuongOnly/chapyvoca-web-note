/**
 * @file 05-source/frontend/app-classroom/src/routes/learn/learn-tabs.ts
 * @purpose Các góc của Góc học tập (/hoc/<slug>): bộ từ (Từ vựng, Động từ ly hợp, Lượng từ, Thương mại), Ngữ pháp, Mẫu câu, Đọc mỗi ngày — slug URL tiếng Việt ↔ loại dữ liệu; cấp HSK có sẵn lấy từ manifest
 * @exports LearnTab, LEARN_TABS, tabOfPath, levelsFor, packKindOf
 * @reuses schemas (ZhDeck, ZhLevel, ZhManifest, ZH_LEVELS)
 * @standards CC-01 (một nguồn), ADR-0015
 * @change openspec/changes/zh-learning
 */
import { ZH_LEVELS, type ZhDeck, type ZhLevel, type ZhManifest } from "@classplay/schemas";

/** Một góc học. */
export type LearnTab =
  | { readonly slug: string; readonly view: "deck"; readonly deck: ZhDeck; readonly key: string }
  | { readonly slug: string; readonly view: "starter" | "grammar" | "sentences" | "reading" | "speaking"; readonly key: string };

/** Mọi góc học theo thứ tự hiển thị (Mở đầu nằm trước HSK 1). */
export const LEARN_TABS: readonly LearnTab[] = [
  { slug: "mo-dau", view: "starter", key: "site.learn.starter" },
  { slug: "tu-vung", view: "deck", deck: "tu_vung_mau", key: "site.learn.vocab" },
  { slug: "ngu-phap", view: "grammar", key: "site.learn.grammar" },
  { slug: "ly-hop", view: "deck", deck: "dong_tu_ly_hop", key: "site.learn.separable" },
  { slug: "luong-tu", view: "deck", deck: "luong_tu", key: "site.learn.measure" },
  { slug: "thuong-mai", view: "deck", deck: "tu_thuong_mai", key: "site.learn.business" },
  { slug: "mau-cau", view: "sentences", key: "site.learn.sentences" },
  { slug: "luyen-noi", view: "speaking", key: "site.learn.speaking" },
  { slug: "doc", view: "reading", key: "site.learn.reading" },
];

/** Góc có thẻ để học thuộc / ôn / tính tiến độ (bỏ Mở đầu, Luyện nói, Bài đọc — không có thẻ từ). */
export function isCardCorner(tab: LearnTab): boolean {
  return tab.view === "deck" || tab.view === "grammar" || tab.view === "sentences";
}

/** Góc của đường dẫn "/hoc/<slug>"; "/hoc" → null (trang tổng quan). */
export function tabOfPath(path: string): LearnTab | null {
  const slug = path.replace(/^\/hoc\/?/, "");
  return LEARN_TABS.find((t) => t.slug === slug) ?? null;
}

/** Loại gói dữ liệu của một góc (luyện nói dùng mẫu câu). */
export function packKindOf(tab: LearnTab): "vocab-index" | "sentences" | "grammar" | "readings" {
  if (tab.view === "deck") return "vocab-index";
  if (tab.view === "speaking" || tab.view === "sentences") return "sentences";
  return tab.view === "grammar" ? "grammar" : "readings";
}

/** Các cấp có dữ liệu cho một góc (theo manifest). */
export function levelsFor(m: ZhManifest, tab: LearnTab): ZhLevel[] {
  if (tab.view === "starter") return [];
  const kind = packKindOf(tab);
  const deck = tab.view === "deck" ? tab.deck : undefined;
  const have = new Set(m.packs.filter((p) => p.kind === kind && p.deck === deck).map((p) => p.level));
  return ZH_LEVELS.filter((l) => have.has(l));
}
