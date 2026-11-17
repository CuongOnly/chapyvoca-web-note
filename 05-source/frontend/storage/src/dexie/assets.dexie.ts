/**
 * @file 05-source/frontend/storage/src/dexie/assets.dexie.ts
 * @purpose AssetRepo trên IndexedDB (bảng assets của classplay-data): lưu Blob gốc kèm kiểu + thời điểm
 * @exports createDexieAssetRepo
 * @reuses dexie/db, ports/asset-repo
 * @standards ADR-0020, CC-04
 * @change openspec/changes/add-picture-match
 */
import { ok } from "@classplay/schemas";
import type { DataDb } from "./db";
import { checkAsset, newAssetId, type AssetRepo } from "../ports/asset-repo";

/** Kho ảnh trên `db`. */
export function createDexieAssetRepo(db: DataDb): AssetRepo {
  return {
    async put(blob) {
      const r = checkAsset(blob);
      if (!r.ok) return r;
      const id = newAssetId();
      await db.assets.put({ id, blob, type: blob.type, createdAt: Date.now() });
      return ok(id);
    },
    get: async (id) => (await db.assets.get(id))?.blob,
    remove: async (id) => { await db.assets.delete(id); },
  };
}
