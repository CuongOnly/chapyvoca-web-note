-- @file 05-source/database/40-functions/api/admin-set-careers.sql
-- @purpose Ghi cho `import-career-apply` (lưu bản sửa một nghề — meta + pack đã kiểm ở server, đè lên gói tĩnh) và `admin-reset-career` (xoá bản sửa → quay về gói gốc; không có bản sửa → 42501). Có nhật ký.
-- @sql-object api.admin_set_career, api.admin_reset_career
-- @standards SQL-05, SQL-07, SEC-04
-- @change openspec/changes/add-career-content
create or replace function api.admin_set_career(p_id text, p_meta jsonb, p_pack jsonb) returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  perform app.assert_platform_admin();
  insert into app.zh_careers (id, meta, pack, updated_by) values (p_id, p_meta, p_pack, app.current_user_id())
  on conflict (id) do update set meta = excluded.meta, pack = excluded.pack, updated_by = excluded.updated_by, updated_at = now();
  insert into app.admin_audit (actor, action, target) values (app.current_user_id(), 'career.set', p_id);
end $$;

create or replace function api.admin_reset_career(p_id text) returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  perform app.assert_platform_admin();
  delete from app.zh_careers where id = p_id;
  if not found then raise exception 'not found' using errcode = '42501'; end if;
  insert into app.admin_audit (actor, action, target) values (app.current_user_id(), 'career.reset', p_id);
end $$;
