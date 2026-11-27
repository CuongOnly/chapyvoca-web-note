/**
 * @file 05-source/frontend/app-classroom/src/features/delight/celebrate.ts
 * @purpose Pháo chúc mừng bằng engine-kit/fx/confetti (không thêm thư viện): "game" = một loạt pháo giữa màn hình khi xong ván; "level" = pháo hai bên mép bắn liên tục 3 s (kiểu Magic UI side cannons) + dòng chúc mừng; canvas phủ toàn màn hình không bắt chuột, tự gỡ sau khi hạt rơi hết; giảm chuyển động / máy yếu (tier low) → không bắn, chỉ hiện dòng chữ
 * @exports celebrate, CelebrateKind
 * @reuses engine-kit (createConfetti, createScope), domain (createSeededRng, expandSeed), contracts (QualityPort, QualityTier)
 * @standards PERFORMANCE §4–5 (bể hạt theo tier, DPR ≤ 2), rule 8 (≤ 3 nháy/giây, giảm chuyển động), rule 4 (scope dọn hết)
 * @change openspec/changes/add-delight-effects
 */
import type { QualityPort, QualityTier } from "@classplay/contracts";
import { createSeededRng, expandSeed } from "@classplay/domain";
import { createConfetti, createScope } from "@classplay/engine-kit";
import "./delight.css";

/** Loại chúc mừng. */
export type CelebrateKind = "game" | "level";

const TIERS: readonly QualityTier[] = ["high", "medium", "low"];
const CANNON_MS = 3000;
const CANNON_EVERY_MS = 350; // ≤ 3 loạt mỗi giây (rule 8)
const FALL_MS = 2600;
const MESSAGE_MS = 5000;
const LEFT = 0.02;
const RIGHT = 0.98;
const CANNON_Y = 0.62;
const GAME_Y = 0.35;
const CENTER = 0.5;
const SEED_WORDS = 2;

/** Tier đã đo (use-ambient ghi lên <html>). */
function currentTier(): QualityTier {
  return TIERS.find((t) => t === document.documentElement.dataset["tier"]) ?? "medium";
}

/** Có được chuyển động không. */
function motionAllowed(): boolean {
  return document.documentElement.dataset["motion"] !== "reduced" && !matchMedia("(prefers-reduced-motion: reduce)").matches && currentTier() !== "low";
}

/** Dòng chúc mừng (vùng thông báo lịch sự, tự ẩn). */
function announce(text: string): HTMLElement {
  const p = document.createElement("p");
  p.className = "dl-cheer";
  p.setAttribute("role", "status");
  p.dataset["testid"] = "celebrate-message";
  p.textContent = text;
  document.body.append(p);
  return p;
}

/** Chúc mừng; `message` hiện kèm (nếu có). */
export function celebrate(kind: CelebrateKind, message?: string): void {
  const scope = createScope();
  if (message) { const p = announce(message); scope.add(() => { p.remove(); }); }
  scope.timeout(() => { scope.dispose(); }, kind === "level" ? FALL_MS + MESSAGE_MS : MESSAGE_MS); // pháo bắn trong lúc chữ hiện; gỡ sau khi hạt rơi hết
  if (!motionAllowed()) return;
  const canvas = document.createElement("canvas");
  canvas.className = "dl-confetti";
  canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);
  scope.add(() => { canvas.remove(); });
  const seed = crypto.getRandomValues(new Uint32Array(SEED_WORDS));
  const quality: QualityPort = { tier: currentTier(), onChange: () => () => undefined };
  const fx = createConfetti(canvas, scope, { rng: createSeededRng(expandSeed(seed.at(0) ?? 1)), quality });
  if (kind === "game") { fx.burst(CENTER, GAME_Y); return; }
  const cannons = scope.child();
  const fire = (): void => { fx.burst(LEFT, CANNON_Y); fx.burst(RIGHT, CANNON_Y); };
  fire();
  cannons.interval(fire, CANNON_EVERY_MS);
  cannons.timeout(() => { cannons.dispose(); }, CANNON_MS);
}
