/**
 * @file 05-source/backend/server/src/modules/admin/import-messages-preview/db.ts
 * @purpose Gọi đúng MỘT report.i18n_messages (dùng lại truy vấn của get-messages). Không gì khác.
 * @exports query
 * @reuses modules/admin/get-messages/db
 * @standards SQL-09, CC-12
 * @change openspec/changes/add-translation-manager
 */
export { query } from "../get-messages/db";
