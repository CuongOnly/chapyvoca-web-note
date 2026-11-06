/**
 * @file 05-source/frontend/games/alchemist-match/src/manifest.ts
 * @purpose GameManifest của Ghép cặp giả kim: DOM, cần câu hỏi loại pairs, từ lớp 1 trở lên, hồi hộp nhẹ, cả lớp theo tổ
 * @exports manifest
 * @reuses contracts
 * @standards CC-01, PERFORMANCE §8, GAME-DESIGN-RULES §6 (game 3)
 * @change openspec/changes/game-alchemist-match
 */
import { CONTRACT_VERSION, type GameManifest } from "@classplay/contracts";

/** Khai báo game cho host. */
export const manifest: GameManifest = {
  id: "alchemist-match",
  version: "1.0.0",
  contractVersion: CONTRACT_VERSION,
  titleKey: "game.alchemistMatch.title",
  gradeBands: ["g1-2", "g3-5", "g6-9", "g10-11"],
  subjects: "any",
  requiresKinds: ["pairs"],
  render: "dom",
  minTier: "low",
  budgets: { codeKbGzip: 45, assetsKb: { high: 0, medium: 0, low: 0 } },
  suspense: "light",
  players: { min: 1, max: 100 },
};
