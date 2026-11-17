/**
 * @file 05-source/frontend/app-classroom/src/app/repos.ts
 * @purpose Bộ kho dùng chung của app trên MỘT CSDL IndexedDB (lớp, sự kiện, câu hỏi, đồng bộ) + kho ảnh câu hỏi (ADR-0020)
 * @exports appRepos, appAssets
 * @reuses @classplay/storage (createDb, createDexieRepos, createDexieAssetRepo)
 * @standards CC-04, ADR-0020
 * @change openspec/changes/add-picture-match
 */
import { createDb, createDexieAssetRepo, createDexieRepos, type AssetRepo, type DataDb, type Repos } from "@classplay/storage";

let db: DataDb | null = null;
let repos: Repos | null = null;
let assets: AssetRepo | null = null;
const dataDb = (): DataDb => { db ??= createDb(); return db; };

/** Bộ kho dùng chung của app (tạo ở lần gọi đầu). */
export function appRepos(): Repos {
  repos ??= createDexieRepos(dataDb());
  return repos;
}

/** Kho ảnh câu hỏi (cùng CSDL). */
export function appAssets(): AssetRepo {
  assets ??= createDexieAssetRepo(dataDb());
  return assets;
}
