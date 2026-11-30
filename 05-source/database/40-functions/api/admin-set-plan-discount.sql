-- @file 05-source/database/40-functions/api/admin-set-plan-discount.sql
-- @purpose Ghi cho hành động `admin-set-plan-discount`: quản trị đặt % giảm (0–99) cho MỘT gói → giá bán = giá niêm yết × (100 − %) làm tròn tới đồng; dưới 1.000 ₫ bị từ chối; giá lần đầu không còn thấp hơn giá bán thì bỏ (giữ ràng buộc); ghi nhật ký quản trị cùng giao dịch; đơn đã tạo giữ số tiền đã chụp
-- @sql-object api.admin_set_plan_discount
-- @standards SQL-05, SQL-07, SEC-04 (kiểm platform_admin trong DB), ADR-0019
-- @change openspec/changes/admin-configure-plan-discounts
create or replace function api.admin_set_plan_discount(p_code text, p_discount_percent integer) returns bigint
language plpgsql security definer set search_path = pg_catalog, app as $$
declare v_list bigint; v_old bigint; v_price bigint;
begin
  perform app.assert_platform_admin();
  if p_discount_percent is null or p_discount_percent not between 0 and 99 then raise exception 'bad percent' using errcode = '23514'; end if;
  select p.list_price_vnd, p.price_vnd into v_list, v_old from app.billing_plans as p where p.code = p_code for update;
  if not found then raise exception 'unknown plan' using errcode = '42501'; end if;
  v_price := round(v_list * (100 - p_discount_percent) / 100.0);
  if v_price < 1000 then raise exception 'price too low' using errcode = '23514'; end if;
  update app.billing_plans as p set price_vnd = v_price,
    first_price_vnd = case when p.first_price_vnd is not null and p.first_price_vnd >= v_price then null else p.first_price_vnd end
  where p.code = p_code;
  insert into app.admin_audit (actor, action, target, detail)
  values (app.current_user_id(), 'billing.plan.discount', p_code, jsonb_build_object('percent', p_discount_percent, 'oldPrice', v_old, 'newPrice', v_price));
  return v_price;
end $$;
