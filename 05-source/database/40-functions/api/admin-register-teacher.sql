-- @file 05-source/database/40-functions/api/admin-register-teacher.sql
-- @purpose Ghi cho `admin-create-teacher`: kiểm platform_admin + trường tồn tại, rồi ghi nhật ký bằng ID người dùng (không bao giờ ghi email — S1)
-- @sql-object api.admin_register_teacher
-- @standards SQL-05, SEC-02, SEC-04, SEC-23
-- @change openspec/changes/add-admin-console
create or replace function api.admin_register_teacher(p_school uuid, p_user text) returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  perform app.assert_platform_admin();
  if not exists (select 1 from app.schools where id = p_school) then
    raise exception 'unknown school' using errcode = '22023';
  end if;
  insert into app.admin_audit (actor, action, target, detail)
  values (app.current_user_id(), 'teacher.create', p_user, jsonb_build_object('school', p_school));
end $$;
