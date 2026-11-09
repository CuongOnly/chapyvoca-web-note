-- @file 05-source/database/40-functions/app/assert-learner.sql
-- @purpose Chặn khi người dùng của giao dịch không phải học viên có thật (auth."user".role = learner) — mọi api.learner_* gọi đầu tiên
-- @sql-object app.assert_learner
-- @standards SEC-04 (CSDL tự kiểm vai trò, không tin server), SQL-05
-- @change openspec/changes/add-google-sign-in
create or replace function app.assert_learner() returns void language plpgsql stable security definer set search_path = pg_catalog, app as $$
begin
  if not exists (select 1 from auth."user" as u where u.id = app.current_user_id() and u.role = 'learner') then
    raise exception 'forbidden' using errcode = '42501';
  end if;
end $$;
