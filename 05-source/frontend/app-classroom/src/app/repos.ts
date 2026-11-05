/**
 * @file 05-source/frontend/app-classroom/src/app/repos.ts
 * @purpose Một bộ kho dữ liệu (Dexie `classplay-data`) cho mỗi tab, mở lười khi feature đầu tiên cần
 * @exports appRepos
 * @reuses storage (createDb, createDexieRepos, Repos)
 * @standards CC-04 (feature chỉ thấy cổng Repos), SEC-12 (IndexedDB, không localStorage)
 * @change openspec/changes/roster-editor
 */
import { createDb, createDexieRepos, type Repos } from "@classplay/storage";

let repos: Repos | null = null;

/** Bộ kho dùng chung của app (tạo ở lần gọi đầu). */
export function appRepos(): Repos {
  repos ??= createDexieRepos(createDb());
  return repos;
}
