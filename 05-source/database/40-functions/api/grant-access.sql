-- @file 05-source/database/40-functions/api/grant-access.sql
-- @purpose Ghi cho hành động `grant-access`: quản trị cấp thêm N tháng HOẶC N ngày cho một học viên có thật (bù lỗi, tặng), bắt buộc lý do, nối tiếp khoảng còn hạn như khi mua; ghi nhật ký 'billing.grant' — trả id khoảng
-- @sql-object api.grant_access
-- @standards ADR-0019 §7, SEC-04, SQL-11
-- @change openspec/changes/add-paywall
create or replace function api.grant_access(p_user text, p_months integer, p_days integer, p_reason text) returns bigint
language plpgsql security definer set search_path = pg_catalog, app as $$
declare
  v_id bigint;
begin
  perform app.assert_platform_admin();
  if not exists (select 1 from auth."user" as u where u.id = p_user and u.role = 'learner') then raise exception 'unknown learner' using errcode = '22023'; end if;
  if length(coalesce(btrim(p_reason), '')) not between 3 and 200 or coalesce(p_months, 0) not between 0 and 120 or coalesce(p_days, 0) not between 0 and 3650 then
    raise exception 'bad grant' using errcode = '22023';
  end if;
  v_id := app.add_access_period(p_user, nullif(p_months, 0), nullif(p_days, 0), null, null, app.current_user_id(), btrim(p_reason));
  insert into app.admin_audit (actor, action, target, detail)
  values (app.current_user_id(), 'billing.grant', p_user, jsonb_build_object('period', v_id, 'months', coalesce(p_months, 0), 'days', coalesce(p_days, 0), 'reason', btrim(p_reason)));
  return v_id;
end $$;
