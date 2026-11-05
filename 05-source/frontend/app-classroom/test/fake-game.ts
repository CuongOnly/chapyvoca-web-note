// @purpose Game giả cho test host: dùng scope của engine-kit (listener, timer, khung hình) và ghi lại vòng đời.
// @standards CC-13, TS-03 (dữ liệu giả)
import { CONTRACT_VERSION, type GameContext, type GameInstance, type GameManifest, type GamePlugin } from "@classplay/contracts";
import { createScope } from "@classplay/engine-kit";

/** Manifest hợp lệ tối thiểu. */
export const fakeManifest: GameManifest = {
  id: "fake-game", version: "0.0.1", contractVersion: CONTRACT_VERSION, titleKey: "game.fake.title",
  gradeBands: ["g1-2"], subjects: "any", requiresKinds: [], render: "dom", minTier: "low",
  budgets: { codeKbGzip: 1, assetsKb: { high: 0, medium: 0, low: 0 } }, suspense: "none", players: { min: 1, max: 50 },
};

/** Số scope đang sống (để kiểm tra rò rỉ). */
export const live: { scopes: number; lastContext: GameContext | null } = { scopes: 0, lastContext: null };

/** Plugin giả: gắn một nút, một listener toàn cục, một timer và một task khung hình. */
export const fakeGame: GamePlugin = {
  manifest: fakeManifest,
  mount(ctx: GameContext): Promise<GameInstance> {
    const scope = createScope({ parent: ctx.signal });
    live.scopes += 1;
    live.lastContext = ctx;
    scope.add(() => { live.scopes -= 1; });
    const btn = document.createElement("button");
    btn.textContent = "fake";
    ctx.container.append(btn);
    scope.on(window, "resize", () => undefined);
    scope.interval(() => undefined, 1000);
    return Promise.resolve({
      start: () => Promise.resolve(),
      pause: () => undefined,
      resume: () => undefined,
      destroy: () => { scope.dispose(); },
    });
  },
};
