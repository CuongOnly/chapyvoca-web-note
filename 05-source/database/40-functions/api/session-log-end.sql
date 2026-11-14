-- @file 05-source/database/40-functions/api/session-log-end.sql
-- @purpose Ghi kết thúc phiên (hook Better Auth sau khi XOÁ phiên): lý do 'signout' (người dùng đăng xuất) hoặc 'expired' (thư viện dọn phiên hết hạn); chỉ khi phiên không còn trong auth.session; đã kết thúc thì giữ nguyên. Ngoại lệ rule 12 (không assert_*): gọi từ hook trước khi có người dùng, an toàn vì chỉ chạm phiên ĐÃ bị xoá
-- @sql-object api.session_log_end
-- @standards SQL-05, SEC-04
-- @change openspec/changes/add-admin-activity
drop function if exists api.session_log_end(text);
create or replace function api.session_log_end(p_session text, p_reason text) returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  if exists (select 1 from auth.session as s where s.id = p_session) then return; end if;
  update app.session_log set ended_at = now(), end_reason = case when p_reason = 'expired' then 'expired' else 'signout' end where session_id = p_session and ended_at is null;
end $$;
