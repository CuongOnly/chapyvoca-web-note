/**
 * @file 05-source/frontend/app-classroom/src/routes/home/map-art.tsx
 * @purpose Tranh "Bản đồ học tập kỳ thú" vẽ bằng SVG nội tuyến (trời, mây trôi, núi, đồi, sông, cầu, con đường uốn lượn, cây, lâu đài, làng mái cong, thành phố, rương báu) — màu qua lớp CSS (home.css), không ảnh tải từ mạng
 * @exports MapArt, MapClouds, ChestArt
 * @reuses -
 * @standards ADR-0015 (minh hoạ tự vẽ), rule 8 (trang trí: aria-hidden), PERFORMANCE §4 (chuyển động chỉ transform/opacity ở CSS)
 * @change openspec/changes/ui-sunny-shell
 */
import type { ReactNode } from "react";

/** Một cái cây (thân + tán hai lớp). */
function Tree({ x, y, s = 1 }: { readonly x: number; readonly y: number; readonly s?: number }): ReactNode {
  return (
    <g transform={`translate(${String(x)} ${String(y)}) scale(${String(s)})`}>
      <rect x="-3" y="0" width="6" height="14" rx="2" className="art-trunk" />
      <circle cx="0" cy="-6" r="13" className="art-tree" />
      <circle cx="-5" cy="-10" r="7" className="art-tree-hi" />
    </g>
  );
}

/** Mây là lớp HTML riêng phủ trên tranh (trôi bằng transform của phần tử HTML → GPU ghép lớp, không vẽ lại cả SVG mỗi khung). */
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

/** Nền: trời, núi xa, đồi, sông + cầu. */
function Land(): ReactNode {
  return (
    <>
      <rect width="640" height="400" className="art-sky" />
      <path d="M0 170 L70 90 L130 150 L200 70 L280 160 L360 95 L440 165 L520 80 L640 150 V400 H0Z" className="art-mount" />
      <path d="M0 200 Q120 140 240 190 T480 180 T640 170 V400 H0Z" className="art-hill-far" />
      <path d="M0 260 Q140 200 300 250 T640 230 V400 H0Z" className="art-hill" />
      <path d="M640 240 Q560 270 520 310 T430 400 H470 Q500 330 560 300 T640 280Z" className="art-river" />
      <path d="M498 330 q22 -14 44 0" className="art-bridge" />
      <path d="M0 330 Q160 300 320 340 T640 330 V400 H0Z" className="art-hill-near" />
    </>
  );
}

/** Con đường uốn lượn nối các trạm (vẽ dần bằng CSS). */
function Road(): ReactNode {
  const d = "M60 360 C140 330 120 260 200 250 S330 300 360 250 S420 170 500 175 S600 140 590 90";
  return (
    <g>
      <path d={d} className="art-road" />
      <path d={d} className="art-road__dash" />
      <path d={d} className="art-road__cover" pathLength="100" />
    </g>
  );
}

/** Lâu đài "Sổ tay trò chơi". */
function Castle(): ReactNode {
  return (
    <g transform="translate(70 150)">
      <rect x="0" y="20" width="70" height="46" rx="4" className="art-castle" />
      <rect x="-10" y="6" width="20" height="60" rx="3" className="art-castle-tower" />
      <rect x="60" y="6" width="20" height="60" rx="3" className="art-castle-tower" />
      <path d="M-14 8 L0 -16 L14 8Z M56 8 L70 -16 L84 8Z M20 22 L35 -2 L50 22Z" className="art-roof" />
      <rect x="28" y="40" width="14" height="26" rx="7" className="art-door" />
      <path d="M0 -16 v-10 l10 4 -10 4" className="art-flag" />
    </g>
  );
}

/** Làng mái cong "Làng lượng từ" + đèn lồng. */
function Village(): ReactNode {
  return (
    <g transform="translate(420 120)">
      <rect x="0" y="20" width="52" height="32" className="art-house" />
      <path d="M-10 22 Q26 -2 62 22 Q26 10 -10 22Z" className="art-roof" />
      <rect x="18" y="32" width="14" height="20" className="art-door" />
      <line x1="66" y1="8" x2="66" y2="52" className="art-pole" />
      <ellipse cx="66" cy="18" rx="7" ry="9" className="art-lantern" />
    </g>
  );
}

/** Thành phố "Thành phố trò chuyện". */
function City(): ReactNode {
  return (
    <g transform="translate(530 40)">
      <rect x="0" y="20" width="22" height="50" rx="3" className="art-tower-a" />
      <rect x="26" y="0" width="26" height="70" rx="3" className="art-tower-b" />
      <rect x="56" y="30" width="20" height="40" rx="3" className="art-tower-a" />
      {[8, 22, 36, 50].map((y) => <rect key={y} x="32" y={y} width="14" height="6" rx="1" className="art-window" />)}
    </g>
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

/** Toàn bộ bản đồ. */
export function MapArt(): ReactNode {
  return (
    <svg className="hm-map__art" viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <Land />
      <Road />
      <Castle /><Village /><City />
      <Tree x={250} y={215} /><Tree x={275} y={225} s={0.8} /><Tree x={232} y={232} s={0.9} />
      <Tree x={300} y={300} s={1.1} /><Tree x={330} y={315} s={0.85} />
      <Tree x={160} y={330} s={0.9} /><Tree x={600} y={250} s={0.8} /><Tree x={40} y={250} s={0.9} />
    </svg>
  );
}
