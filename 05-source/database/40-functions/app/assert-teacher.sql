-- @file 05-source/database/40-functions/app/assert-teacher.sql
-- @purpose Trợ giúp nội bộ app.assert_teacher(class): chỉ giáo viên của lớp mới được thao tác (42501)
-- @sql-object app.assert_teacher(uuid)
-- @standards SEC-04, SQL-05
-- @change openspec/changes/db-data-layer
create or replace function app.assert_teacher(p_class uuid) returns void language plpgsql stable as $$
begin
  if p_class is null or not exists (select 1 from app.class_teachers
                 where class_id = p_class and user_id = app.current_user_id()) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
end $$;
