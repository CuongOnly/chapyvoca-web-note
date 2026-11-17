/**
 * @file 05-source/frontend/storage/src/memory/assets.memory.ts
 * @purpose AssetRepo trong bộ nhớ (test, môi trường không có IndexedDB) — cùng luật kiểm như bản IndexedDB
 * @exports createMemoryAssetRepo
 * @reuses ports/asset-repo
 * @standards ADR-0020, CC-13
 * @change openspec/changes/add-picture-match
 */
import { ok } from "@classplay/schemas";
import { checkAsset, newAssetId, type AssetRepo } from "../ports/asset-repo";

/** Kho ảnh trong bộ nhớ. */
export function createMemoryAssetRepo(): AssetRepo {
  const map = new Map<string, Blob>();
  return {
    put(blob) {
      const r = checkAsset(blob);
      if (!r.ok) return Promise.resolve(r);
      const id = newAssetId();
      map.set(id, blob);
      return Promise.resolve(ok(id));
    },
    get: (id) => Promise.resolve(map.get(id)),
    remove: (id) => { map.delete(id); return Promise.resolve(); },
  };
}
