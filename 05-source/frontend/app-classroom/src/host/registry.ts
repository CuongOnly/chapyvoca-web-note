/**
 * @file 05-source/frontend/app-classroom/src/host/registry.ts
 * @purpose Danh mục game: mỗi game nạp lười bằng import() (một chunk riêng, kèm từ điển của game), chỉ tải khi giáo viên chọn
 * @exports GameMessages, LoadedGame, GameEntry, GAMES, findGame
 * @reuses contracts (GamePlugin)
 * @standards PERFORMANCE §8 (chunk riêng cho mỗi game), CC-12, rule 7
 * @change openspec/changes/game-radar-spotlight
 */
import type { GamePlugin } from "@classplay/contracts";

/** Từ điển vi/en của một game. */
export interface GameMessages { readonly vi: Readonly<Record<string, string>>; readonly en: Readonly<Record<string, string>> }
/** Game đã nạp: plugin + từ điển. */
export interface LoadedGame { readonly plugin: GamePlugin; readonly messages: GameMessages }

/** Một mục trong danh mục game. */
export interface GameEntry {
  readonly id: string;
  readonly titleKey: string;
  readonly icon: string;
  load(): Promise<LoadedGame>;
}

/** Game đã sẵn sàng. */
export const GAMES: readonly GameEntry[] = [
  {
    id: "magic-wheel", titleKey: "game.magicWheel.title", icon: "🎡",
    load: async () => { const m = await import("@classplay/game-magic-wheel"); return { plugin: m.default, messages: m.messages }; },
  },
  {
    id: "radar-spotlight", titleKey: "game.radarSpotlight.title", icon: "🔦",
    load: async () => { const m = await import("@classplay/game-radar-spotlight"); return { plugin: m.default, messages: m.messages }; },
  },
  {
    id: "alchemist-match", titleKey: "game.alchemistMatch.title", icon: "⚗️",
    load: async () => { const m = await import("@classplay/game-alchemist-match"); return { plugin: m.default, messages: m.messages }; },
  },
  {
    id: "picture-match", titleKey: "game.pictureMatch.title", icon: "🖼️",
    load: async () => { const m = await import("@classplay/game-picture-match"); return { plugin: m.default, messages: m.messages }; },
  },
];

/** Tìm game theo id. */
export function findGame(id: string): GameEntry | undefined {
  return GAMES.find((g) => g.id === id);
}
