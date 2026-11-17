/**
 * @file 05-source/frontend/app-classroom/src/routes/home/game-arena.tsx
 * @purpose Đấu trường trò chơi trang chủ: đủ 12 trò trong lưới gọn (mỗi thẻ là MỘT liên kết lớn — ảnh + tên, mô tả hiện khi rê/đọc màn hình) → /tro-choi?game=…; 4 cột máy tính (cân chiều cao Bản đồ học tập), 2–3 cột điện thoại, không cuộn ngang (MOB)
 * @exports GameArena, ARENA_GAMES
 * @reuses home/arena-art, site/site-link, shell-context
 * @standards ADR-0015, MOB (thẻ ≥ 48 px, lưới tự co), rule 7
 * @change openspec/changes/ui-sunny-shell
 */
import type { ReactNode } from "react";
import { useT } from "../../app/shell-context";
import { SiteLink } from "../site/site-link";
import { ArenaArt, type ArenaArtId } from "./arena-art";

/** Trò chơi trong đấu trường (id = mã game ở Khu trò chơi). */
export const ARENA_GAMES: readonly { readonly id: string; readonly art: ArenaArtId }[] = [
  { id: "bubbles", art: "bubbles" },
  { id: "match", art: "cards" },
  { id: "race", art: "race" },
  { id: "pinyin", art: "pinyin" },
  { id: "listen", art: "listen" },
  { id: "mole", art: "mole" },
  { id: "hanzi", art: "hanzi" },
  { id: "truefalse", art: "truefalse" },
  { id: "fill", art: "fill" },
  { id: "tone", art: "tone" },
  { id: "order", art: "order" },
  { id: "sprint", art: "sprint" },
];

/** Đấu trường trò chơi. */
export function GameArena(): ReactNode {
  const t = useT();
  return (
    <section className="hm-arena" aria-labelledby="hm-arena-h" data-ambient>
      <h2 id="hm-arena-h" className="hm-title hm-title--shout">{t("home.arena.title")}</h2>
      <ul className="hm-games">
        {ARENA_GAMES.map((g) => (
          <li key={g.id} className="hm-game">
            <SiteLink href={`/tro-choi?game=${g.id}`} className="hm-game__link" testId={`play-${g.id}`}>
              <ArenaArt id={g.art} />
              <span className="hm-game__name">{t(`home.arena.${g.id}.name`)}</span>
              <span className="hm-game__desc">{t(`home.arena.${g.id}.desc`)}</span>
            </SiteLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
