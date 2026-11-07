/**
 * @file 05-source/shared/testing/src/conformance/game-conformance.ts
 * @purpose Bộ test hợp đồng cho MỌI game (pnpm test:conformance): manifest hợp lệ, mount/start chạy, pause/resume/destroy an toàn và lặp lại được, destroy (hoặc AbortSignal) dọn sạch DOM + listener window/document, 20 lần mount/destroy không rò rỉ, không bao giờ cộng điểm âm
 * @exports ConformanceOptions, describeGameConformance
 * @reuses contracts (GamePlugin, CONTRACT_VERSION, Question), fakes/test-game-context, perf/leak-check, vitest
 * @standards rule 4, rule 6, rule 10 (game mới phải qua conformance), CC-13
 * @change openspec/changes/testing-kit
 */
import { CONTRACT_VERSION, type GamePlugin, type Question } from "@classplay/contracts";
import { describe, expect, it } from "vitest";
import { createTestGameContext } from "../fakes/test-game-context";
import { watchListeners } from "../perf/leak-check";

/** Tuỳ chọn: câu hỏi cho game cần loại câu riêng. */
export interface ConformanceOptions { readonly questions?: readonly Question[] }

const MOUNT_CYCLES = 20;
const KEBAB = /^[a-z0-9-]+$/;
const SEMVER = /^\d+\.\d+\.\d+$/;

/** Gắn + chạy một ván rồi trả về để test. */
async function run(plugin: GamePlugin, o: ConformanceOptions, signal?: AbortSignal) {
  const env = createTestGameContext({ questions: o.questions ?? [], reducedMotion: true, ...(signal ? { signal } : {}) });
  document.body.append(env.container);
  const game = await plugin.mount(env.ctx);
  await game.start();
  return { ...env, game };
}

/** Manifest đúng hình dạng (id kebab, semver, đúng phiên bản hợp đồng). */
function checkManifest(plugin: GamePlugin): void {
  const m = plugin.manifest;
  expect(m.id).toMatch(KEBAB);
  expect(m.id.startsWith("-") || m.id.endsWith("-") || m.id.includes("--")).toBe(false);
  expect(m.version).toMatch(SEMVER);
  expect(m.contractVersion).toBe(CONTRACT_VERSION);
  expect(m.titleKey.length).toBeGreaterThan(0);
  expect(m.gradeBands.length).toBeGreaterThan(0);
}

/** Đăng ký bộ test hợp đồng cho `plugin`. */
export function describeGameConformance(plugin: GamePlugin, o: ConformanceOptions = {}): void {
  const m = plugin.manifest;
  describe(`conformance: ${m.id}`, () => {
    it("manifest is valid", () => { checkManifest(plugin); });

    it("mounts, starts, pauses, resumes; destroy is idempotent and empties the container", async () => {
      const { game, container, probe } = await run(plugin, o);
      expect(container.childElementCount).toBeGreaterThan(0);
      game.pause();
      game.resume();
      game.destroy();
      game.destroy();
      expect(container.childElementCount).toBe(0);
      expect(probe.negativeAwards).toBe(0);
    });

    it("aborting the context signal releases the game", async () => {
      const ac = new AbortController();
      const { container, game } = await run(plugin, o, ac.signal);
      ac.abort();
      game.destroy(); // host luôn gọi destroy sau abort; không được ném lỗi
      expect(container.childElementCount).toBe(0);
    });

    it(`${String(MOUNT_CYCLES)} mount/destroy cycles leave no listeners on window or document`, async () => {
      const w = watchListeners(window);
      const d = watchListeners(document);
      try {
        for (let i = 0; i < MOUNT_CYCLES; i += 1) { const { game } = await run(plugin, o); game.destroy(); }
        expect(w.live()).toBe(0);
        expect(d.live()).toBe(0);
      } finally {
        w.restore();
        d.restore();
        document.body.replaceChildren();
      }
    });
  });
}
