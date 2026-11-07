/**
 * @file 05-source/frontend/app-classroom/src/routes/home/learning-map.tsx
 * @purpose Thẻ "Bản đồ học tập kỳ thú": tranh bản đồ + các trạm (liên kết thật tới từng góc học/trò chơi), rương báu, thanh XP, Chapy vẫy chào; điện thoại: trạm xếp thành lưới dưới tranh
 * @exports LearningMap
 * @reuses home/map-art, site/site-link, site/site-icons, shell-context
 * @standards ADR-0015, MOB-01..05 (≥ 48 px, không tràn), rule 8 (mỗi trạm có chữ, không chỉ màu), SEO (liên kết thật)
 * @change openspec/changes/ui-sunny-shell
 */
import type { ReactNode } from "react";
import { useT } from "../../app/shell-context";
import { Icon } from "../site/site-icons";
import { SiteLink } from "../site/site-link";
import type { SiteIcon } from "../site/site-nav";
import { ChestArt, MapArt, MapClouds } from "./map-art";

/** Trạm trên bản đồ: vị trí (lớp CSS hm-station--<id>) + đích + chữ. */
const STATIONS: readonly { readonly id: string; readonly href: string; readonly key: string; readonly icon: SiteIcon }[] = [
  { id: "games", href: "/tro-choi", key: "home.map.games", icon: "game" },
  { id: "vocab", href: "/hoc/tu-vung", key: "home.map.vocab", icon: "book" },
  { id: "grammar", href: "/hoc/ngu-phap", key: "home.map.grammar", icon: "book" },
  { id: "measure", href: "/hoc/luong-tu", key: "home.map.measure", icon: "star" },
  { id: "city", href: "/hoc/mau-cau", key: "home.map.city", icon: "chat" },
  { id: "review", href: "/on-tap", key: "home.map.review", icon: "review" },
];

/** Thanh XP (đồng sao + thanh + nhãn). */
function XpBar({ xp }: { readonly xp: number }): ReactNode {
  const t = useT();
  return (
    <div className="hm-xp" role="img" aria-label={t("home.map.xp", { xp })}>
      <span className="hm-xp__coin" aria-hidden="true"><Icon name="star" size={20} /></span>
      <progress className="hm-xp__bar" value={xp % 100} max={100} aria-hidden="true" />
      <span className="hm-xp__label" aria-hidden="true">XP</span>
    </div>
  );
}

/** Lấp lánh trang trí (bốn cánh). */
function Sparkle({ className }: { readonly className: string }): ReactNode {
  return (
    <svg className={className} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <path d="M20 2 C22 14 26 18 38 20 C26 22 22 26 20 38 C18 26 14 22 2 20 C14 18 18 14 20 2Z" className="art-sparkle" />
    </svg>
  );
}

/** Thẻ bản đồ học tập. */
export function LearningMap({ xp = 0 }: { readonly xp?: number }): ReactNode {
  const t = useT();
  return (
    <section className="hm-card hm-map" aria-labelledby="hm-map-h" data-testid="learning-map" data-ambient>
      <h2 id="hm-map-h" className="hm-title">{t("home.map.title")} <Sparkle className="hm-title__spark" /></h2>
      <div className="hm-map__frame">
        <MapArt />
        <MapClouds />
        <ChestArt />
        <XpBar xp={xp} />
        <ol className="hm-stations">
          {STATIONS.map((s, i) => (
            <li key={s.id} className={`hm-station hm-station--${s.id}`}>
              <SiteLink href={s.href} className="hm-station__link">
                <span className="hm-station__pin" aria-hidden="true">{i + 1}</span>
                <span>{t(s.key)}</span>
              </SiteLink>
            </li>
          ))}
        </ol>
      </div>
      <img className="hm-map__chapy" src="/brand/chapy-256.webp" width="140" height="140" alt={t("stage.mascotAlt")} decoding="async" />
      <Sparkle className="hm-map__spark" />
    </section>
  );
}
