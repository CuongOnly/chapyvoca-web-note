/**
 * @file 05-source/frontend/app-classroom/src/routes/home/arena-art.tsx
 * @purpose Ảnh thu nhỏ SVG cho 4 trò chơi ở "Đấu trường trò chơi" (bong bóng pinyin, ghép thẻ, đua xe, xếp chữ) — tự vẽ, màu qua lớp CSS, chữ Hán/pinyin là văn bản SVG (dấu tiếng Việt/thanh điệu hiển thị đúng)
 * @exports ArenaArt, ArenaArtId
 * @reuses -
 * @standards ADR-0015, rule 8 (trang trí aria-hidden)
 * @change openspec/changes/ui-sunny-shell
 */
import type { ReactNode } from "react";

/** Mã ảnh. */
export type ArenaArtId = "bubbles" | "cards" | "race" | "pinyin" | "listen";

/** Bong bóng bay lên có chữ. */
function Bubbles(): ReactNode {
  const items = [[50, 70, 26, "mā", "a"], [110, 46, 22, "ài", "b"], [160, 80, 28, "nǐ", "c"], [212, 52, 20, "hǎo", "d"], [86, 118, 18, "wǒ", "b"]] as const;
  return (
    <>
      <rect width="260" height="160" className="art-sky" />
      {items.map(([x, y, r, txt, tone]) => (
        <g key={txt} className="art-bubble-g">
          <circle cx={x} cy={y} r={r} className={`art-bubble art-bubble--${tone}`} />
          <circle cx={x - r / 3} cy={y - r / 3} r={r / 4} className="art-shine" />
          <text x={x} y={y + 5} textAnchor="middle" className="art-text">{txt}</text>
        </g>
      ))}
      <path d="M0 150 Q130 128 260 150 V160 H0Z" className="art-hill" />
    </>
  );
}

/** Thẻ lật xếp lưới. */
function Cards(): ReactNode {
  const tiles = ["爱", "A", "好", "?", "你", "B", "书", "?"];
  return (
    <>
      <rect width="260" height="160" className="art-cards-bg" />
      {tiles.map((c, i) => (
        <g key={`${c}${String(i)}`} transform={`translate(${String(22 + (i % 4) * 56)} ${String(18 + Math.floor(i / 4) * 66)})`}>
          <rect width="46" height="56" rx="9" className={`art-tile art-tile--${String(i % 4)}`} />
          <text x="23" y="37" textAnchor="middle" className="art-text art-text--big">{c}</text>
        </g>
      ))}
    </>
  );
}

/** Đường đua + xe. */
function Race(): ReactNode {
  return (
    <>
      <rect width="260" height="160" className="art-sky" />
      <path d="M0 160 L100 60 H160 L260 160Z" className="art-track" />
      <path d="M130 64 V160" className="art-track-line" />
      <g className="art-car-g" transform="translate(104 98)">
        <rect x="0" y="10" width="52" height="24" rx="8" className="art-car" />
        <path d="M10 10 Q26 -8 42 10Z" className="art-car-top" />
        <circle cx="12" cy="36" r="8" className="art-wheel" /><circle cx="40" cy="36" r="8" className="art-wheel" />
      </g>
      <rect x="20" y="20" width="36" height="10" className="art-flag-check" /><rect x="204" y="20" width="36" height="10" className="art-flag-check" />
    </>
  );
}

/** Ô chữ pinyin chờ xếp. */
function Pinyin(): ReactNode {
  const chips = ["zhōng", "guó", "rén"];
  return (
    <>
      <rect width="260" height="160" className="art-cards-bg" />
      <text x="130" y="58" textAnchor="middle" className="art-text art-text--hanzi">中国人</text>
      {chips.map((c, i) => (
        <g key={c} transform={`translate(${String(28 + i * 72)} 86)`}>
          <rect width="62" height="40" rx="12" className={`art-tile art-tile--${String(i + 1)}`} />
          <text x="31" y="26" textAnchor="middle" className="art-text">{c}</text>
        </g>
      ))}
    </>
  );
}

/** Tai nghe + sóng âm + chữ 听. */
function Listen(): ReactNode {
  return (
    <>
      <rect width="260" height="160" className="art-sky" />
      <path d="M70 100 v-25 a60 60 0 0 1 120 0 v25" className="art-headband" />
      <rect x="54" y="92" width="30" height="44" rx="12" className="art-tile art-tile--0" />
      <rect x="176" y="92" width="30" height="44" rx="12" className="art-tile art-tile--0" />
      {[0, 1, 2].map((i) => <path key={i} d={`M${String(112 + i * 14)} 46 q8 16 0 32`} className="art-wave" />)}
      <text x="130" y="128" textAnchor="middle" className="art-text art-text--hanzi">听</text>
    </>
  );
}

const ART: ReadonlyMap<ArenaArtId, () => ReactNode> = new Map([["bubbles", Bubbles], ["cards", Cards], ["race", Race], ["pinyin", Pinyin], ["listen", Listen]]);

/** Ảnh thu nhỏ của một trò chơi. */
export function ArenaArt({ id }: { readonly id: ArenaArtId }): ReactNode {
  const Art = ART.get(id) ?? Bubbles;
  return (
    <svg className="hm-game__art" viewBox="0 0 260 160" aria-hidden="true" focusable="false">
      <Art />
    </svg>
  );
}
