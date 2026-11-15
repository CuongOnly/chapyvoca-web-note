/**
 * @file 05-source/frontend/app-admin/src/file-io.ts
 * @purpose Tệp ở trang quản trị (dùng chung bản dịch + từ điển): tải Blob về máy với tên cho trước (thu hồi URL ngay sau), đọc tệp người chọn thành base64 để gửi server (không đưa nội dung vào DOM)
 * @exports download, toBase64, MAX_UPLOAD_BYTES
 * @reuses -
 * @standards SEC-25 (tệp là dữ liệu), CC-01 (một chỗ)
 * @change openspec/changes/add-dictionary-excel
 */

/** Tệp tải lên tối đa (khớp giới hạn server). */
export const MAX_UPLOAD_BYTES = 2_000_000;

/** Tải Blob về máy. */
export function download(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => { URL.revokeObjectURL(url); }, 0);
}

/** Tệp → base64. */
export async function toBase64(file: File): Promise<string> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}
