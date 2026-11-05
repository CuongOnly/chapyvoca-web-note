/**
 * @file 05-source/frontend/app-classroom/src/app/download.ts
 * @purpose Tải một chuỗi xuống thành file (sao lưu lớp JSON, file mẫu CSV); thu hồi URL ngay sau khi bấm
 * @exports downloadText
 * @reuses -
 * @standards CC-12 (dùng chung: class-roster, question-bank), rule 4 (thu hồi object URL)
 * @change openspec/changes/content-import
 */

/** Tải `text` xuống với tên `fileName` và kiểu `type`. */
export function downloadText(fileName: string, text: string, type = "application/json"): void {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();
  setTimeout(() => { URL.revokeObjectURL(url); }, 0);
}
