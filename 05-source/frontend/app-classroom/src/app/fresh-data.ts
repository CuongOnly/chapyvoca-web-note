/**
 * @file 05-source/frontend/app-classroom/src/app/fresh-data.ts
 * @purpose Bản build mới chạy lần đầu trên máy (mã khác "appBuild" đã lưu): nội dung bài học ĐÃ ĐỔI (manifest.json mới khác bản trong Cache Storage) → xoá gói đệm "zh-packs" để không học trên gói cũ; nội dung không đổi → giữ nguyên (máy lớp học vẫn dùng offline được). Bản sao cài đặt / bản dịch / từ quản trị KHÔNG xoá (mỗi lần mở trang đã tự làm mới từ máy chủ). TUYỆT ĐỐI không đụng dữ liệu người học (tiến độ, XP, đăng nhập, cấp HSK, luyện dịch, đơn chờ)
 * @exports APP_BUILD, PACK_CACHE, MANIFEST_URL, freshenForBuild
 * @reuses @classplay/storage (preferences)
 * @standards PERFORMANCE §6 (offline-first, không tải lại thừa), SEC-24, CC-05 (lỗi lưu trữ/mạng không làm hỏng trang)
 * @change openspec/changes/fix-app-update
 */
import { createDexiePreferenceStore } from "@classplay/storage";

/** Mã bản build (vite define lúc build; chạy dev/test → "dev"). */
export const APP_BUILD: string = typeof __APP_BUILD__ === "string" ? __APP_BUILD__ : "dev";
/** Kho Cache Storage chứa gói bài học (runtimeCaching "zh-packs"). */
export const PACK_CACHE = "zh-packs";
/** Danh mục gói: đổi khi nội dung bài học đổi. */
export const MANIFEST_URL = "/packs/zh/manifest.json";

/** Nội dung bài học đã đổi so với gói đệm chưa (không có bản đệm → chưa đổi; lỗi mạng → coi như chưa đổi, giữ offline). */
async function packsChanged(): Promise<boolean> {
  const cache = await caches.open(PACK_CACHE);
  const old = await cache.match(MANIFEST_URL);
  if (!old) return false;
  const fresh = await fetch(MANIFEST_URL, { cache: "no-store" }).catch(() => null);
  if (!fresh?.ok) return false;
  return (await fresh.text()) !== (await old.text());
}

/** Bản build khác lần trước → nội dung đổi thì xoá gói đệm; ghi mã mới. true = vừa xoá gói đệm. */
export async function freshenForBuild(build: string = APP_BUILD): Promise<boolean> {
  try {
    const prefs = createDexiePreferenceStore();
    if ((await prefs.get("appBuild")) === build) return false;
    const changed = typeof caches !== "undefined" && (await packsChanged());
    if (changed) await caches.delete(PACK_CACHE);
    await prefs.set("appBuild", build);
    return changed;
  } catch {
    return false; // không có IndexedDB / Cache Storage: không sao, tải mạng như thường
  }
}
