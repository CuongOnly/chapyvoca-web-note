/**
 * @file 05-source/frontend/app-classroom/src/host/game-host.ts
 * @purpose Gắn/huỷ game vào vùng game: kiểm tra phiên bản contract, mỗi lần gắn có root riêng + AbortController riêng, destroy() giải phóng tất cả
 * @exports MountError, MountOptions, MountedGame, mountGame
 * @reuses host/context-factory, schemas (Result)
 * @standards rule 4 (destroy giải phóng tất cả), rule 2 (game là module mệnh lệnh), CC-05 (lỗi dự kiến trả Result)
 * @change openspec/changes/game-host
 */
import { CONTRACT_VERSION, type GameInstance, type GamePlugin } from "@classplay/contracts";
import { err, ok, type Result } from "@classplay/schemas";
import { createGameContext, type HostDeps } from "./context-factory";

/** Lý do không gắn được game ("aborted" = người gọi đã huỷ trong lúc tải). */
export type MountError = "contract_mismatch" | "mount_failed" | "aborted";

/** Tuỳ chọn gắn game. */
export interface MountOptions {
  readonly signal?: AbortSignal;
  /** Nhận lỗi bất ngờ của game (mặc định: chỉ bản dev ném lại). */
  readonly onError?: (error: unknown) => void;
}

/** Game đang chạy trong vùng game. */
export interface MountedGame {
  readonly id: string;
  /** Idempotent: huỷ game, ngắt signal, gỡ root của lần gắn này (không đụng game khác). */
  destroy(): void;
}

/** Chỉ bản dev mới ném lại lỗi để thấy stack; lớp học thấy màn "Bỏ qua / Về menu". */
function reportDev(error: unknown): void {
  if (import.meta.env.DEV) queueMicrotask(() => { throw error; });
}

/** Gắn `plugin` vào `deps.container` (trong một root riêng) và bắt đầu chơi. */
export async function mountGame(plugin: GamePlugin, deps: Omit<HostDeps, "signal">, opts: MountOptions = {}): Promise<Result<MountedGame, MountError>> {
  const version: number = plugin.manifest.contractVersion; // game build cũ/mới có thể khai báo số khác lúc chạy
  if (version !== CONTRACT_VERSION) return err("contract_mismatch");
  if (opts.signal?.aborted) return err("aborted");
  const ctrl = new AbortController();
  const root = document.createElement("div");
  root.className = "cp-game-root";
  deps.container.append(root);
  let instance: GameInstance | null = null;
  let done = false;
  const release = (): void => {
    if (done) return;
    done = true;
    ctrl.abort();
    try { instance?.destroy(); } finally { root.remove(); }
  };
  try {
    const cancelled = (): boolean => opts.signal?.aborted === true;
    instance = await plugin.mount(createGameContext({ ...deps, container: root, signal: ctrl.signal }));
    if (!cancelled()) await instance.start();
    if (cancelled()) { release(); return err("aborted"); }
    return ok({ id: plugin.manifest.id, destroy: release });
  } catch (error) {
    release();
    (opts.onError ?? reportDev)(error);
    return err("mount_failed");
  }
}
