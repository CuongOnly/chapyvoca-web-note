-- @file 05-source/database/40-functions/api/start-session.sql
-- @purpose Ghi cho hành động `start-session`: mở một tiết học cho lớp của giáo viên
-- @sql-object api.start_session
-- @standards SQL-05, SEC-04
-- @change openspec/changes/db-data-layer
create or replace function api.start_session(p_class uuid, p_subject text) returns uuid
language plpgsql security definer set search_path = pg_catalog, app as $$
declare v_id uuid;
begin
  perform app.assert_teacher(p_class);
  insert into app.class_sessions (school_id, class_id, subject)
  values (app.current_school(), p_class, p_subject) returning id into v_id;
  return v_id;
end $$;
