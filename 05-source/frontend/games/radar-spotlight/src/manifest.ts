/**
 * @file 05-source/frontend/games/radar-spotlight/src/manifest.ts
 * @purpose GameManifest của Đèn pha: DOM, cả lớp (1–100), mọi khối lớp, chưa cần loại câu hỏi, hồi hộp đầy đủ
 * @exports manifest
 * @reuses contracts
 * @standards CC-01, PERFORMANCE §8
 * @change openspec/changes/game-radar-spotlight
 */
import { CONTRACT_VERSION, type GameManifest } from "@classplay/contracts";

/** Khai báo game cho host. */
export const manifest: GameManifest = {
  id: "radar-spotlight",
  version: "1.0.0",
  contractVersion: CONTRACT_VERSION,
  titleKey: "game.radarSpotlight.title",
  gradeBands: ["preschool", "g1-2", "g3-5", "g6-9", "g10-11"],
  subjects: "any",
  requiresKinds: [],
  render: "dom",
  minTier: "low",
  budgets: { codeKbGzip: 45, assetsKb: { high: 0, medium: 0, low: 0 } },
  suspense: "full",
  players: { min: 1, max: 100 },
};
