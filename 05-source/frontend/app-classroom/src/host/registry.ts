/**
 * @file 05-source/frontend/app-classroom/src/host/registry.ts
 * @purpose Danh mục game: mỗi game nạp lười bằng import() (một chunk riêng), chỉ tải khi giáo viên chọn
 * @exports GameEntry, GAMES, findGame
 * @reuses contracts (GamePlugin)
 * @standards PERFORMANCE §8 (chunk riêng cho mỗi game), CC-12
 * @change openspec/changes/game-host
 */
import type { GamePlugin } from "@classplay/contracts";

/** Một mục trong danh mục game. */
export interface GameEntry {
  readonly id: string;
  readonly titleKey: string;
  readonly icon: string;
  load(): Promise<GamePlugin>;
}

/** Game đã sẵn sàng (game-magic-wheel sẽ thêm mục đầu tiên). */
export const GAMES: readonly GameEntry[] = [];

/** Tìm game theo id. */
export function findGame(id: string): GameEntry | undefined {
  return GAMES.find((g) => g.id === id);
}
