-- @file 05-source/database/40-functions/api/gifts.sql
-- @purpose Hành động `create-gift` (ai cũng tạo được một lượt tặng Chapy bó cỏ — học viên thì gắn tài khoản; giới hạn 5 lượt chờ mỗi tài khoản/giờ, khách bị giới hạn tần suất ở máy chủ) và `get-gift` (trạng thái theo mã: chờ / đã nhận + số tiền)
-- @sql-object api.create_gift, api.gift_status
-- @standards SQL-05, SQL-07, SEC-04, ADR-0019
-- @change openspec/changes/add-launch-access
create or replace function api.create_gift() returns text
language plpgsql security definer set search_path = pg_catalog, app as $$
declare
  v_user text := nullif(app.current_user_id(), '');
  v_code text;
begin
  if v_user is not null and (select count(*) from app.gifts as g where g.user_id = v_user and g.status = 'pending' and g.created_at > now() - interval '1 hour') >= 5 then
    raise exception 'too many open gifts' using errcode = '54000';
  end if;
  for i in 1..3 loop
    begin
      insert into app.gifts (code, user_id) values (app.new_gift_code(), v_user) returning code into v_code;
      exit;
    exception when unique_violation then
      if i = 3 then raise; end if;
    end;
  end loop;
  return v_code;
end $$;

create or replace function api.gift_status(p_code text) returns jsonb
language sql stable security definer set search_path = pg_catalog, app as $$
  select jsonb_build_object('status', g.status, 'amountVnd', g.amount_vnd) from app.gifts as g where g.code = upper(p_code)
$$;
