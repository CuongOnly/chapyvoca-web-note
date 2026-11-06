-- @file 05-source/database/40-functions/maint/purge-class.sql
-- @purpose Thủ tục bảo trì maint.purge_class: xoá dữ liệu cuối kỳ của một lớp (Luật 91/2025; chỉ classplay_maint)
-- @sql-object maint.purge_class
-- @standards SQL-05, SEC-09
-- @change openspec/changes/db-data-layer
create or replace procedure maint.purge_class(p_school uuid, p_class uuid)
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  perform set_config('app.school_id', p_school::text, true);
  perform set_config('app.purge', 'on', true);
  delete from app.events where session_id in (select id from app.class_sessions where class_id = p_class);
  delete from app.class_sessions where class_id = p_class;
  delete from app.students where class_id = p_class;
  delete from app.teams where class_id = p_class;
  perform set_config('app.purge', 'off', true);
end $$;
