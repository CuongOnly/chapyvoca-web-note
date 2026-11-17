/**
 * @file 05-source/frontend/app-classroom/src/host/asset-loader.ts
 * @purpose Nạp sẵn ảnh của câu hỏi cho một phiên chơi (ADR-0020): gom MediaRef.assetId của mọi câu, đọc Blob gốc từ kho ảnh, tạo URL blob: (giữ nguyên độ phân giải), cổng AssetPort đọc đồng bộ cho game; release() thu hồi mọi URL (rule 4)
 * @exports assetIdsOf, createAssetLoader, AssetLoader
 * @reuses contracts (AssetPort, Question), app/repos (appAssets, nạp lười)
 * @standards rule 4 (gỡ sạch), SEC (game không tự tải), ADR-0020
 * @change openspec/changes/add-picture-match
 */
import type { AssetPort, Question } from "@classplay/contracts";

/** Bộ nạp ảnh của một phiên. */
export interface AssetLoader {
  readonly port: AssetPort;
  /** Nạp ảnh của các câu (lỗi từng ảnh bị bỏ qua → url null). */
  load(questions: readonly Question[]): Promise<void>;
  release(): void;
}

/** Mã ảnh (không trùng) của các câu. */
export function assetIdsOf(questions: readonly Question[]): string[] {
  return [...new Set(questions.flatMap((q) => (q.media ?? []).filter((m) => m.kind === "image").map((m) => m.assetId)))];
}

/** Bộ nạp; `read` = đọc Blob theo mã (mặc định kho ảnh IndexedDB). */
export function createAssetLoader(read?: (id: string) => Promise<Blob | undefined>): AssetLoader {
  const urls = new Map<string, string>();
  let released = false;
  const get = read ?? ((id: string) => import("../app/repos").then((m) => m.appAssets().get(id)));
  return {
    port: { url: (id) => urls.get(id) ?? null },
    async load(questions) {
      await Promise.all(assetIdsOf(questions).map(async (id) => {
        const blob = await get(id).catch(() => undefined);
        if (blob && !released && !urls.has(id)) urls.set(id, URL.createObjectURL(blob));
      }));
    },
    release() { released = true; for (const u of urls.values()) URL.revokeObjectURL(u); urls.clear(); },
  };
}
