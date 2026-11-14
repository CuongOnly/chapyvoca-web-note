-- @file 05-source/database/40-functions/api/support-rate-message.sql
-- @purpose Học viên đánh giá một câu trả lời (của Chapy hoặc người hỗ trợ) trong cuộc CỦA MÌNH: 1 hữu ích, -1 chưa đúng, 0 bỏ đánh giá; "chưa đúng" (mới đổi sang) đánh dấu cuộc chưa đọc cho quản trị để xem lại — bấm đi bấm lại không làm ngập hộp thư
-- @sql-object api.support_rate_message
-- @standards SQL-05, SEC-04, ADR-0018
-- @change openspec/changes/add-support-rating
create or replace function api.support_rate_message(p_message bigint, p_rating integer) returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
declare v_thread uuid; v_before smallint;
begin
  perform app.assert_learner();
  if p_rating is null or p_rating not in (-1, 0, 1) then raise exception 'invalid rating' using errcode = '22023'; end if;
  select m.rating into v_before from app.support_messages as m where m.id = p_message;
  update app.support_messages as m set rating = nullif(p_rating, 0)::smallint, rated_at = case when p_rating = 0 then null else now() end
  where m.id = p_message and m.role in ('assistant', 'admin')
    and exists (select 1 from app.support_threads as t where t.id = m.thread_id and t.user_id = app.current_user_id())
  returning m.thread_id into v_thread;
  if v_thread is null then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_rating = -1 and v_before is distinct from -1 then update app.support_threads set unread_admin = true where id = v_thread; end if;
end $$;
