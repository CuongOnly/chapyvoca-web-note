/**
 * @file 05-source/frontend/games/magic-wheel/src/manifest.ts
 * @purpose GameManifest của Vòng quay: DOM, mọi khối lớp, chưa cần loại câu hỏi (gọi tên trước; câu hỏi đến cùng turn-flow), hồi hộp đầy đủ
 * @exports manifest
 * @reuses contracts
 * @standards CC-01, PERFORMANCE §8 (ngân sách chunk game)
 * @change openspec/changes/game-magic-wheel
 */
import { CONTRACT_VERSION, type GameManifest } from "@classplay/contracts";

/** Khai báo game cho host. */
export const manifest: GameManifest = {
  id: "magic-wheel",
  version: "1.0.0",
  contractVersion: CONTRACT_VERSION,
  titleKey: "game.magicWheel.title",
  gradeBands: ["preschool", "g1-2", "g3-5", "g6-9", "g10-11"],
  subjects: "any",
  requiresKinds: [],
  render: "dom",
  minTier: "low",
  budgets: { codeKbGzip: 45, assetsKb: { high: 0, medium: 0, low: 0 } },
  suspense: "full",
  players: { min: 1, max: 100 },
};
