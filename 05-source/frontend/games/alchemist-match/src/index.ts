/**
 * @file 05-source/frontend/games/alchemist-match/src/index.ts
 * @purpose GamePlugin Ghép cặp giả kim (câu hỏi loại pairs, chơi theo tổ) + từ điển vi/en của game
 * @exports default plugin, messages
 * @reuses ./manifest, ./game, ./i18n
 * @standards TS-07, CC-01, rule 7
 * @change openspec/changes/game-alchemist-match
 */
import type { GamePlugin } from "@classplay/contracts";
import { createMatchGame } from "./game";
import en from "./i18n/en.json";
import vi from "./i18n/vi.json";
import { manifest } from "./manifest";

/** Từ điển của game (host chỉ nhận khoá game.*). */
export const messages = { vi, en } as const;

/** Plugin cho host. */
const plugin: GamePlugin = {
  manifest,
  mount: (ctx) => Promise.resolve(createMatchGame(ctx)),
};

export default plugin;
