-- @file 05-source/database/40-functions/api/support-reserve-answer.sql
-- @purpose Giữ chỗ một lượt trả lời AI cho học viên đang gọi (nguyên tử: cộng 1 chỉ khi còn dưới hạn mức hôm nay) — true = được gọi AI
-- @sql-object api.support_reserve_answer
-- @standards SQL-05, ALG (giữ chỗ nguyên tử chống vượt hạn mức), SEC-04
-- @change openspec/changes/add-chapy-assistant
create or replace function api.support_reserve_answer() returns boolean
language plpgsql security definer set search_path = pg_catalog, app as $$
declare v_quota integer := (select daily_quota from app.assistant_settings where id = 1); v_rows integer;
begin
  perform app.assert_learner();
  insert into app.assistant_usage as u (user_id, day, used) values (app.current_user_id(), (now() at time zone 'Asia/Ho_Chi_Minh')::date, 1)
  on conflict (user_id, day) do update set used = u.used + 1 where u.used < v_quota;
  get diagnostics v_rows = row_count;
  return v_rows = 1 and v_quota >= 1;
end $$;
