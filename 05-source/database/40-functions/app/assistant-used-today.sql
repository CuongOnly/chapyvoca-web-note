-- @file 05-source/database/40-functions/app/assistant-used-today.sql
-- @purpose Số lượt trả lời AI học viên đang gọi đã giữ chỗ hôm nay (giờ Việt Nam) — dùng cho hạn mức
-- @sql-object app.assistant_used_today
-- @standards ALG (hạn mức), SEC-04
-- @change openspec/changes/add-chapy-assistant
create or replace function app.assistant_used_today() returns integer language sql stable security definer set search_path = pg_catalog, app as $$
  select coalesce((select u.used from app.assistant_usage as u where u.user_id = app.current_user_id() and u.day = (now() at time zone 'Asia/Ho_Chi_Minh')::date), 0)
$$;
