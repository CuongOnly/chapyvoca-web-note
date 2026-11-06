/**
 * @file 05-source/frontend/app-admin/src/form-value.ts
 * @purpose Đọc một ô của FormData thành chuỗi (tệp/thiếu → giá trị dự phòng) — một chỗ cho mọi biểu mẫu
 * @exports field
 * @reuses -
 * @standards TS-03, CC-01
 * @change openspec/changes/add-admin-console
 */

/** Giá trị chuỗi của ô `name`. */
export function field(form: FormData, name: string, fallback = ""): string {
  const v = form.get(name);
  return typeof v === "string" ? v : fallback;
}
