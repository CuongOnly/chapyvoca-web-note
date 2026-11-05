/**
 * @file 05-source/frontend/games/magic-wheel/src/index.ts
 * @purpose GamePlugin Vòng quay may mắn (≤ 12 ô; lớp đông hơn: ô của bạn được chọn + 11 bạn khác) + từ điển vi/en của game
 * @exports default plugin, messages
 * @reuses ./manifest, ./game, ./i18n
 * @standards TS-07 (chỉ bề mặt công khai), CC-01, rule 7
 * @change openspec/changes/game-magic-wheel
 */
import type { GamePlugin } from "@classplay/contracts";
import { createWheelGame } from "./game";
import en from "./i18n/en.json";
import vi from "./i18n/vi.json";
import { manifest } from "./manifest";

/** Từ điển của game (host trộn vào localizer khi nạp game). */
export const messages = { vi, en } as const;

/** Plugin cho host. */
const plugin: GamePlugin = {
  manifest,
  mount: (ctx) => Promise.resolve(createWheelGame(ctx)),
};

export default plugin;
