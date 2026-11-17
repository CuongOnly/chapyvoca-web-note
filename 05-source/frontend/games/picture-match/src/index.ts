/**
 * @file 05-source/frontend/games/picture-match/src/index.ts
 * @purpose GamePlugin Ghép ảnh – từ + từ điển game.pictureMatch.*
 * @exports default plugin, messages
 * @reuses contracts, game, manifest, i18n
 * @standards CC-01, ADR-0020
 * @change openspec/changes/add-picture-match
 */
import type { GamePlugin } from "@classplay/contracts";
import { createPictureGame } from "./game";
import en from "./i18n/en.json";
import vi from "./i18n/vi.json";
import { manifest } from "./manifest";

/** Từ điển của game (host chỉ nhận khoá game.*). */
export const messages = { vi, en } as const;

/** Plugin cho host. */
const plugin: GamePlugin = {
  manifest,
  mount: (ctx) => Promise.resolve(createPictureGame(ctx)),
};

export default plugin;
