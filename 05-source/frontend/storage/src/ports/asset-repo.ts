/**
 * @file 05-source/frontend/storage/src/ports/asset-repo.ts
 * @purpose Cổng AssetRepo: ảnh giáo viên tải lên cho câu hỏi (ADR-0020) — lưu NGUYÊN tệp gốc (không nén lại, không đổi kích thước → giữ nguyên độ phân giải), chỉ PNG/JPEG/WebP/GIF ≤ 10 MB, mã ngẫu nhiên hợp lệ cho MediaRef.assetId
 * @exports AssetRepo, AssetError, ASSET_TYPES, ASSET_MAX_BYTES, checkAsset, newAssetId
 * @reuses schemas (Result)
 * @standards SEC-24 (chỉ kiểu ảnh cho phép, giới hạn dung lượng), CC-04, ADR-0020
 * @change openspec/changes/add-picture-match
 */
import { err, ok, type Result } from "@classplay/schemas";

/** Kiểu ảnh cho phép (SVG bị loại: có thể chứa script). */
export const ASSET_TYPES: readonly string[] = ["image/png", "image/jpeg", "image/webp", "image/gif"];
/** Dung lượng tối đa mỗi ảnh. */
export const ASSET_MAX_BYTES = 10 * 1024 * 1024;

/** Lỗi lưu ảnh. */
export type AssetError = "type" | "too_large" | "empty";

/** Kiểm tệp trước khi lưu. */
export function checkAsset(blob: Blob): Result<Blob, AssetError> {
  if (blob.size === 0) return err("empty");
  if (!ASSET_TYPES.includes(blob.type)) return err("type");
  if (blob.size > ASSET_MAX_BYTES) return err("too_large");
  return ok(blob);
}

/** Mã ảnh mới (hợp lệ với idTextSchema: chữ, số, -, _). */
export function newAssetId(): string {
  return "img-" + crypto.randomUUID();
}

/** Kho ảnh. */
export interface AssetRepo {
  /** Lưu tệp gốc; trả mã ảnh. */
  put(blob: Blob): Promise<Result<string, AssetError>>;
  /** Tệp theo mã (undefined = không có). */
  get(id: string): Promise<Blob | undefined>;
  /** Xoá một ảnh. */
  remove(id: string): Promise<void>;
}
