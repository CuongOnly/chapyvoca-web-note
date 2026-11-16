-- @file 05-source/database/40-functions/api/revoke-access.sql
-- @purpose Ghi cho hành động `revoke-access`: quản trị thu hồi một khoảng dùng chưa thu hồi (hoàn tiền, cấp nhầm), bắt buộc lý do; khoảng giữ lại trong sổ (không xoá); ghi nhật ký 'billing.revoke'
-- @sql-object api.revoke_access
-- @standards ADR-0019 §7, SEC-04, SQL-11
-- @change openspec/changes/add-paywall
create or replace function api.revoke_access(p_period bigint, p_reason text) returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
declare
  v_user text;
begin
  perform app.assert_platform_admin();
  if length(coalesce(btrim(p_reason), '')) not between 3 and 200 then raise exception 'bad reason' using errcode = '22023'; end if;
  update app.access_periods set revoked_at = now(), revoke_reason = btrim(p_reason)
  where id = p_period and revoked_at is null
  returning user_id into v_user;
  if v_user is null then raise exception 'not found' using errcode = 'P0002'; end if;
  insert into app.admin_audit (actor, action, target, detail)
  values (app.current_user_id(), 'billing.revoke', v_user, jsonb_build_object('period', p_period, 'reason', btrim(p_reason)));
end $$;
