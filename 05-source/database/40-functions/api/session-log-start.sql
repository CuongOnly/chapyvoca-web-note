-- @file 05-source/database/40-functions/api/session-log-start.sql
-- @purpose Ghi bắt đầu phiên (gọi từ hook Better Auth sau khi tạo phiên): CHỈ khi phiên có thật trong auth.session của đúng người dùng (máy chủ không ghi bừa được); vai trò đọc từ auth.user; ghi lại không trùng. Ngoại lệ rule 12 (không assert_*): gọi từ hook Better Auth trước khi có ngữ cảnh người dùng — an toàn vì chỉ ghi khi phiên + người dùng khớp một dòng thật trong auth.session
-- @sql-object api.session_log_start
-- @standards SQL-05 (idempotent), SEC-04 (CSDL tự kiểm)
-- @change openspec/changes/add-admin-activity
create or replace function api.session_log_start(p_session text, p_user text, p_method text) returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
declare v_role text;
begin
  select u.role into v_role from auth.session as s join auth."user" as u on u.id = s."userId" where s.id = p_session and s."userId" = p_user;
  if v_role is null then return; end if; -- không có phiên thật → bỏ qua
  insert into app.session_log (session_id, user_id, role, method)
  values (p_session, p_user, v_role, case when p_method in ('google', 'password') then p_method else 'other' end)
  on conflict (session_id) do nothing;
end $$;
