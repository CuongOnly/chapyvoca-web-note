/**
 * @file 05-source/frontend/app-classroom/src/host/game-host.ts
 * @purpose Gắn/huỷ game vào vùng game: kiểm tra phiên bản contract, sở hữu AbortController, destroy() giải phóng tất cả và làm trống container
 * @exports MountError, MountedGame, mountGame
 * @reuses host/context-factory, schemas (Result)
 * @standards rule 4 (destroy giải phóng tất cả), rule 2 (game là module mệnh lệnh), CC-05 (lỗi dự kiến trả Result)
 * @change openspec/changes/game-host
 */
import { CONTRACT_VERSION, type GamePlugin } from "@classplay/contracts";
import { err, ok, type Result } from "@classplay/schemas";
import { createGameContext, type HostDeps } from "./context-factory";

/** Lý do không gắn được game. */
export type MountError = "contract_mismatch" | "mount_failed";

/** Game đang chạy trong vùng game. */
export interface MountedGame {
  readonly id: string;
  /** Idempotent: huỷ game, ngắt signal, làm trống container. */
  destroy(): void;
}

/** Gắn `plugin` vào `deps.container` và bắt đầu chơi. */
export async function mountGame(plugin: GamePlugin, deps: Omit<HostDeps, "signal">): Promise<Result<MountedGame, MountError>> {
  const version: number = plugin.manifest.contractVersion; // game build cũ/mới có thể khai báo số khác lúc chạy
  if (version !== CONTRACT_VERSION) return err("contract_mismatch");
  const ctrl = new AbortController();
  deps.container.replaceChildren();
  try {
    const instance = await plugin.mount(createGameContext({ ...deps, signal: ctrl.signal }));
    await instance.start();
    let done = false;
    return ok({
      id: plugin.manifest.id,
      destroy() {
        if (done) return;
        done = true;
        ctrl.abort();
        try { instance.destroy(); } finally { deps.container.replaceChildren(); }
      },
    });
  } catch (error) {
    ctrl.abort();
    deps.container.replaceChildren();
    queueMicrotask(() => { throw error; }); // vẫn báo lỗi cho dev, lớp học thì thấy màn "Bỏ qua / Về menu"
    return err("mount_failed");
  }
}
