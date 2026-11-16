-- @file 05-source/database/40-functions/app/add-access-period.sql
-- @purpose Thêm một khoảng dùng cho học viên: khoá theo người (hai thanh toán cùng lúc không chồng sai), lấy khoảng còn hiệu lực kết thúc muộn nhất (bỏ khoảng đã thu hồi), tính bằng app.billing_period với đồng hồ CSDL now() — trả id khoảng mới
-- @sql-object app.add_access_period
-- @standards ADR-0019 §5, SQL-05, ALG (khoá tư vấn theo người)
-- @change openspec/changes/add-paywall
create or replace function app.add_access_period(
  p_user text, p_months integer, p_days integer, p_order uuid, p_plan text, p_by text, p_reason text) returns bigint
language plpgsql volatile set search_path = pg_catalog, app as $$
declare
  v_prev app.access_periods%rowtype;
  v_p record;
  v_id bigint;
begin
  perform pg_advisory_xact_lock(hashtext('access_period:' || p_user));
  select * into v_prev from app.access_periods as a
  where a.user_id = p_user and a.revoked_at is null and a.ends_at > now()
  order by a.ends_at desc limit 1;
  select * into v_p from app.billing_period(now(), p_months, p_days, v_prev.ends_at, v_prev.anchor_date, v_prev.anchor_months);
  insert into app.access_periods (user_id, order_id, plan_code, source, starts_at, ends_at, anchor_date, anchor_months, created_by, reason)
  values (p_user, p_order, p_plan, case when p_order is null then 'grant' else 'purchase' end,
          v_p.starts_at, v_p.ends_at, v_p.anchor_date, v_p.anchor_months, p_by, p_reason)
  returning id into v_id;
  return v_id;
end $$;
