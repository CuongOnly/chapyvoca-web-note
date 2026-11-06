-- @file 05-source/database/40-functions/api/start-session.sql
-- @purpose Ghi cho hành động `start-session`: mở một tiết học cho lớp của giáo viên
-- @sql-object api.start_session
-- @standards SQL-05, SEC-04
-- @change openspec/changes/db-data-layer
create or replace function api.start_session(p_class uuid, p_subject text, p_client_key text default null) returns uuid
language plpgsql security definer set search_path = pg_catalog, app as $$
declare v_id uuid;
begin
  perform app.assert_teacher(p_class);
  if p_client_key is not null then -- gửi lại: trả tiết đã mở
    select s.id into v_id from app.class_sessions as s where s.school_id = app.current_school() and s.class_id = p_class and s.client_key = p_client_key;
    if v_id is not null then return v_id; end if;
  end if;
  insert into app.class_sessions (school_id, class_id, subject, client_key)
  values (app.current_school(), p_class, p_subject, p_client_key) returning id into v_id;
  return v_id;
end $$;
