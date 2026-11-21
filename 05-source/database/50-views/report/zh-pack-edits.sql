-- @file 05-source/database/50-views/report/zh-pack-edits.sql
-- @purpose View đọc công khai: các bản sửa/thêm/xoá mềm của quản trị trên gói từ vựng HSK, động từ ly hợp, lượng từ, thương mại và ngữ pháp
-- @sql-object report.zh_pack_edits
-- @standards SQL-09, ADR-0015
-- @change openspec/changes/add-admin-hsk-cms
create or replace view report.zh_pack_edits as
select e.pack_key, e.item_id, e.op, e.payload, e.updated_at
from app.zh_pack_edits as e
order by e.pack_key, e.item_id;
