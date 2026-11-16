-- @file 05-source/database/40-functions/app/billing-period.sql
-- @purpose Tính MỘT khoảng dùng (hàm thuần, test được với ngày cố định): mua mới → bắt đầu bây giờ, ngày cuối = hôm nay (giờ VN) + N tháng lịch; còn hạn → nối tiếp từ lúc hết hạn cũ, cộng dồn tháng từ mốc cũ (31/1 → 28/2 → 31/3, không trôi); cấp theo ngày → ngày cuối + N ngày; hết hạn = 0 giờ (VN) ngày sau ngày cuối
-- @sql-object app.billing_period
-- @standards ADR-0019 §5, ALG (lịch tháng, không số thực)
-- @change openspec/changes/add-paywall
create or replace function app.billing_period(
  p_now timestamptz, p_months integer, p_days integer,
  p_prev_end timestamptz, p_prev_anchor date, p_prev_months integer,
  out starts_at timestamptz, out ends_at timestamptz, out anchor_date date, out anchor_months integer)
language plpgsql immutable set search_path = pg_catalog, app as $$
declare
  v_tz constant text := 'Asia/Ho_Chi_Minh';
  v_stack boolean := p_prev_end is not null and p_prev_end > p_now;
  v_last date;
begin
  if (coalesce(p_months, 0) > 0) = (coalesce(p_days, 0) > 0) then raise exception 'months xor days' using errcode = '22023'; end if;
  starts_at := case when v_stack then p_prev_end else p_now end;
  if p_months > 0 then
    anchor_date := case when v_stack then p_prev_anchor else (p_now at time zone v_tz)::date end;
    anchor_months := case when v_stack then p_prev_months + p_months else p_months end;
    v_last := (anchor_date + make_interval(months => anchor_months))::date;
  else
    v_last := case when v_stack then (p_prev_end at time zone v_tz)::date - 1 else (p_now at time zone v_tz)::date end + p_days;
    anchor_date := v_last;
    anchor_months := 0;
  end if;
  ends_at := (v_last + 1)::timestamp at time zone v_tz;
end $$;
