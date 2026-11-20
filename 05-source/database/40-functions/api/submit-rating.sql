-- @file 05-source/database/40-functions/api/submit-rating.sql
-- @purpose Ghi cho hành động `submit-rating`: lưu một đánh giá 5 sao (học viên gắn tài khoản, khách ẩn danh) — sao, lời nhắn, nơi đánh giá đã kiểm ở server và bằng CHECK
-- @sql-object api.submit_rating
-- @standards SQL-05, SQL-07, SEC-04
-- @change openspec/changes/add-launch-access
create or replace function api.submit_rating(p_stars integer, p_comment text, p_context text) returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  insert into app.app_ratings (user_id, stars, comment, context) values (nullif(app.current_user_id(), ''), p_stars, btrim(p_comment), p_context);
end $$;
