/**
 * @file 05-source/frontend/games/radar-spotlight/src/index.ts
 * @purpose GamePlugin Đèn pha (gọi tên cả lớp trên lưới tên) + từ điển vi/en của game
 * @exports default plugin, messages
 * @reuses ./manifest, ./game, ./i18n
 * @standards TS-07, CC-01, rule 7
 * @change openspec/changes/game-radar-spotlight
 */
import type { GamePlugin } from "@classplay/contracts";
import { createSpotlightGame } from "./game";
import en from "./i18n/en.json";
import vi from "./i18n/vi.json";
import { manifest } from "./manifest";

/** Từ điển của game (host chỉ nhận khoá game.*). */
export const messages = { vi, en } as const;

/** Plugin cho host. */
const plugin: GamePlugin = {
  manifest,
  mount: (ctx) => Promise.resolve(createSpotlightGame(ctx)),
};

export default plugin;
