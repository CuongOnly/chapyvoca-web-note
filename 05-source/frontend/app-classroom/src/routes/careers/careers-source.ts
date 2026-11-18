/**
 * @file 05-source/frontend/app-classroom/src/routes/careers/careers-source.ts
 * @purpose Nguồn nội dung Học theo nghề: hỏi máy chủ trước (gói tĩnh + bản quản trị đã sửa — add-career-content), lỗi/không có máy chủ/offline → gói tĩnh /packs/zh/careers (luôn có)
 * @exports loadCareerIndex, loadCareerPack
 * @reuses app/api-lazy (getCareers, getCareer — nạp lười), shared/zh-store (zhPacks)
 * @standards CC-05 (Result), PWA (offline vẫn học được), ADR-0015
 * @change openspec/changes/add-career-content
 */
import type { ZhLoadError } from "@classplay/content/zh";
import { ok, type CareerIndex, type CareerPack, type Result } from "@classplay/schemas";
import { zhPacks } from "../shared/zh-store";

const api = () => import("../../app/api-lazy");

/** Chỉ mục nghề hiện hành. */
export async function loadCareerIndex(): Promise<Result<CareerIndex, ZhLoadError>> {
  const r = await api().then((m) => m.getCareers()).catch(() => null);
  return r?.ok ? ok(r.value) : zhPacks().careers();
}

/** Gói một nghề hiện hành. */
export async function loadCareerPack(id: string): Promise<Result<CareerPack, ZhLoadError>> {
  const r = await api().then((m) => m.getCareer({ params: { id } })).catch(() => null);
  return r?.ok ? ok(r.value) : zhPacks().career(id);
}
