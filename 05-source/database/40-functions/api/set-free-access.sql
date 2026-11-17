-- @file 05-source/database/40-functions/api/set-free-access.sql
-- @purpose Ghi cho hành động `set-free-access`: quản trị bật/tắt "Dùng miễn phí" cho một học viên có thật (bạn bè, chính chủ dự án) — bật cần lý do 3–200 ký tự; bật lại = cập nhật lý do; ghi nhật ký 'billing.free' — trả trạng thái mới
-- @sql-object api.set_free_access
-- @standards ADR-0019 §7, SEC-04, SQL-11
-- @change openspec/changes/add-paywall
create or replace function api.set_free_access(p_user text, p_on boolean, p_reason text) returns boolean
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  perform app.assert_platform_admin();
  if not exists (select 1 from auth."user" as u where u.id = p_user and u.role = 'learner') then raise exception 'unknown learner' using errcode = '22023'; end if;
  if p_on is null or (p_on and length(coalesce(btrim(p_reason), '')) not between 3 and 200) then raise exception 'bad free access' using errcode = '22023'; end if;
  if p_on then
    insert into app.free_accounts (user_id, reason, granted_by) values (p_user, btrim(p_reason), app.current_user_id())
    on conflict (user_id) do update set reason = excluded.reason, granted_by = excluded.granted_by, granted_at = now();
  else
    delete from app.free_accounts as f where f.user_id = p_user;
  end if;
  insert into app.admin_audit (actor, action, target, detail)
  values (app.current_user_id(), 'billing.free', p_user, jsonb_build_object('on', p_on, 'reason', nullif(btrim(coalesce(p_reason, '')), '')));
  return p_on;
end $$;
