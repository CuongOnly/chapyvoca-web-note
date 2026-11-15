/**
 * @file 05-source/backend/server/src/modules/admin/import-words-preview/db.ts
 * @purpose Đọc từ điển hiện có để so dòng nhập — dùng lại đúng MỘT truy vấn report.zh_words của get-zh-words. Không gì khác.
 * @exports query, Row
 * @reuses modules/public/get-zh-words/db
 * @standards SQL-09, CC-12
 * @change openspec/changes/add-dictionary-excel
 */
export { query, type Row } from "../../public/get-zh-words/db";
