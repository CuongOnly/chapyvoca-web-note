/**
 * @file 05-source/frontend/app-classroom/src/routes/home/map-art.tsx
 * @purpose Tranh "Bản đồ học tập kỳ thú" minh họa 2D chi tiết (public/brand/learning-map.jpg: lâu đài trò chơi, rừng tre hoa đào, cổng đá, làng đèn lồng, thành phố, sông cầu vòm đỏ) kèm lớp mây trôi GPU và rương báu
 * @exports MapArt, MapClouds, ChestArt
 * @reuses -
 * @standards ADR-0015 (minh hoạ bản đồ), rule 8 (trang trí: aria-hidden), PERFORMANCE §4 (chuyển động chỉ transform/opacity ở CSS, không phình shell JS)
 * @change openspec/changes/upgrade-learning-map-art
 */
import type { ReactNode } from "react";

const MAP_W = 1280;
const MAP_H = 714;

/** Mây là lớp HTML riêng phủ trên tranh (trôi bằng transform của phần tử HTML → GPU ghép lớp). */
export function MapClouds(): ReactNode {
  return (
    <div className="hm-clouds" aria-hidden="true">
      {["a", "b", "c"].map((id) => (
        <svg key={id} className={`hm-cloud hm-cloud--${id}`} viewBox="-50 -30 100 50" focusable="false">
          <ellipse cx="0" cy="0" rx="34" ry="14" className="art-cloud__body" />
          <circle cx="-12" cy="-8" r="13" className="art-cloud__body" />
          <circle cx="10" cy="-11" r="16" className="art-cloud__body" />
        </svg>
      ))}
    </div>
  );
}

/** Rương báu (đặt chồng lên góc khung bản đồ). */
export function ChestArt(): ReactNode {
  return (
    <svg className="hm-chest" viewBox="0 0 80 70" aria-hidden="true" focusable="false">
      <path d="M8 30 Q40 2 72 30 Z" className="art-chest-lid" />
      <rect x="8" y="30" width="64" height="34" rx="6" className="art-chest" />
      <rect x="8" y="38" width="64" height="6" className="art-chest-band" />
      <rect x="34" y="34" width="12" height="16" rx="3" className="art-chest-lock" />
      <circle cx="22" cy="22" r="5" className="art-coin" /><circle cx="56" cy="20" r="6" className="art-coin" /><circle cx="40" cy="14" r="5" className="art-coin" />
    </svg>
  );
}

/** Toàn bộ tranh nền bản đồ kỳ thú. */
export function MapArt(): ReactNode {
  return (
    <img
      className="hm-map__art hm-map__img"
      src="/brand/learning-map.jpg"
      width={MAP_W}
      height={MAP_H}
      alt=""
      aria-hidden="true"
      decoding="async"
      fetchPriority="high"
    />
  );
}
