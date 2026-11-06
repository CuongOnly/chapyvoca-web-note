-- @file 05-source/database/40-functions/api/create-class.sql
-- @purpose Ghi cho hành động `create-class`: giáo viên tạo lớp trong trường mình và thành giáo viên của lớp
-- @sql-object api.create_class
-- @standards SQL-05, SQL-07, SEC-04
-- @change openspec/changes/db-data-layer
create or replace function api.create_class(p_name text, p_grade_band text, p_client_key text default null) returns uuid
language plpgsql security definer set search_path = pg_catalog, app as $$
declare v_id uuid;
begin
  if app.current_user_id() is null or app.current_school() is null then
    raise exception 'no request context' using errcode = '42501';
  end if;
  if p_client_key is not null then -- gửi lại (mất mạng sau khi đã tạo): trả lớp đã có của chính giáo viên này
    select c.id into v_id from app.classes as c join app.class_teachers as t on t.class_id = c.id
    where c.school_id = app.current_school() and c.client_key = p_client_key and t.user_id = app.current_user_id();
    if v_id is not null then return v_id; end if;
  end if;
  insert into app.classes (school_id, name, grade_band, client_key) values (app.current_school(), btrim(p_name), p_grade_band, p_client_key)
  returning id into v_id;
  insert into app.class_teachers (school_id, class_id, user_id) values (app.current_school(), v_id, app.current_user_id());
  return v_id;
end $$;
