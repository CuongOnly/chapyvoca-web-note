-- @file 05-source/database/40-functions/api/admin-reset-pack-edit.sql
-- @purpose Xoá bản ghi đè của quản trị để khôi phục 1 mục về bản gốc trong gói tĩnh (chưa có bản sửa → 42501); có nhật ký
-- @sql-object api.admin_reset_pack_edit
-- @standards SQL-05, SQL-07, SEC-04
-- @change openspec/changes/add-admin-hsk-cms
create or replace function api.admin_reset_pack_edit(p_pack_key text, p_item_id integer) returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  perform app.assert_platform_admin();
  delete from app.zh_pack_edits where pack_key = p_pack_key and item_id = p_item_id;
  if not found then raise exception 'not found' using errcode = '42501'; end if;
  insert into app.admin_audit (actor, action, target)
  values (app.current_user_id(), 'pack.reset', p_pack_key || '#' || p_item_id::text);
end $$;
