-- @file 05-source/database/40-functions/api/admin-set-pack-edit.sql
-- @purpose Ghi một bản sửa hoặc xoá mềm cho 1 mục trong gói HSK/Ngữ pháp/Ly hợp/Lượng từ; chỉ platform_admin, có nhật ký quản trị
-- @sql-object api.admin_set_pack_edit
-- @standards SQL-05, SQL-07, SEC-04
-- @change openspec/changes/add-admin-hsk-cms
create or replace function api.admin_set_pack_edit(p_pack_key text, p_item_id integer, p_op text, p_payload jsonb) returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  perform app.assert_platform_admin();
  insert into app.zh_pack_edits (pack_key, item_id, op, payload, updated_by)
  values (p_pack_key, p_item_id, p_op, coalesce(p_payload, '{}'::jsonb), app.current_user_id())
  on conflict (pack_key, item_id) do update
    set op = excluded.op, payload = excluded.payload, updated_by = excluded.updated_by, updated_at = now();
  insert into app.admin_audit (actor, action, target)
  values (app.current_user_id(), 'pack.' || p_op, p_pack_key || '#' || p_item_id::text);
end $$;
