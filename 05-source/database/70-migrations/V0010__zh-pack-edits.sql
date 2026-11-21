-- @file 05-source/database/70-migrations/V0010__zh-pack-edits.sql
-- @purpose Bản ghi đè của quản trị lên các gói nội dung tiếng Trung (Từ vựng HSK, Động từ ly hợp, Lượng từ, Từ thương mại, Ngữ pháp): mỗi dòng = thêm/sửa ('upsert') hoặc xoá mềm ('delete') một mục theo (pack_key, item_id); gói tĩnh giữ nguyên để học offline. RLS: công khai đọc, chỉ platform_admin ghi/xoá qua api.*.
-- @sql-object app.zh_pack_edits
-- @standards SQL-03, SEC-04, SEC-24, ADR-0015
-- @change openspec/changes/add-admin-hsk-cms
create table app.zh_pack_edits (
  pack_key   text not null check (pack_key ~ '^(vocab:(tu_vung_mau|luong_tu|dong_tu_ly_hop|tu_thuong_mai):(1|2|3|4|5|6|7-9)|grammar:(1|2|3|4|5|6|7-9))$'),
  item_id    integer not null check (item_id >= 0),
  op         text not null check (op in ('upsert', 'delete')),
  payload    jsonb not null default '{}'::jsonb check (jsonb_typeof(payload) = 'object' and octet_length(payload::text) <= 20000),
  updated_by text not null check (length(updated_by) between 1 and 64),
  updated_at timestamptz not null default now(),
  primary key (pack_key, item_id)
);
alter table app.zh_pack_edits enable row level security;
alter table app.zh_pack_edits force row level security;
create policy read_all on app.zh_pack_edits for select using (true);
create policy admin_insert on app.zh_pack_edits for insert with check (app.is_platform_admin());
create policy admin_update on app.zh_pack_edits for update using (app.is_platform_admin()) with check (app.is_platform_admin());
create policy admin_delete on app.zh_pack_edits for delete using (app.is_platform_admin());
