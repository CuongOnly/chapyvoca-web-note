/**
 * @file 05-source/frontend/app-classroom/src/features/zh-arcade/index.ts
 * @purpose Danh sách trò chơi học từ + một hàm gắn (mount) theo mã trò; mỗi trò là module mệnh lệnh trả { destroy }
 * @exports ARCADE_GAMES, ArcadeGameId, mountArcade, ArcadeResult, ArcadeOptions, ArcadeGame
 * @reuses zh-arcade/{match,race,pinyin,bubble,listen}-game, srs-feed, arcade-kit
 * @standards rule 2, rule 4, TS-07
 * @change openspec/changes/zh-games
 */
import type { ArcadeGame, ArcadeOptions } from "./arcade-kit";
import { createBubbleGame } from "./bubble-game";
import { createMatchGame } from "./match-game";
import { createPinyinGame } from "./pinyin-game";
import { createListenGame } from "./listen-game";
import { createRaceGame } from "./race-game";
import "./arcade-games.css";

export type { ArcadeGame, ArcadeOptions, ArcadeResult } from "./arcade-kit";
export { GAME_POOL, pickWords, recordAnswer } from "./srs-feed";

/** Mã trò chơi (trùng mã ở Đấu trường trang chủ). */
export type ArcadeGameId = "bubbles" | "match" | "race" | "pinyin" | "listen";

/** Trò chơi theo thứ tự hiển thị + ảnh thu nhỏ. */
export const ARCADE_GAMES: readonly { readonly id: ArcadeGameId; readonly art: "bubbles" | "cards" | "race" | "pinyin" | "listen" }[] = [
  { id: "bubbles", art: "bubbles" }, { id: "match", art: "cards" }, { id: "race", art: "race" }, { id: "pinyin", art: "pinyin" }, { id: "listen", art: "listen" },
];

const CREATE: ReadonlyMap<ArcadeGameId, (c: HTMLElement, o: ArcadeOptions) => ArcadeGame> = new Map([
  ["bubbles", createBubbleGame], ["match", createMatchGame], ["race", createRaceGame], ["pinyin", createPinyinGame], ["listen", createListenGame],
]);

/** Gắn trò `id` vào `container`. */
export function mountArcade(id: ArcadeGameId, container: HTMLElement, o: ArcadeOptions): ArcadeGame {
  return (CREATE.get(id) ?? createBubbleGame)(container, o);
}
