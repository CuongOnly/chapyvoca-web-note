-- @file 05-source/database/40-functions/api/support-add-assistant-message.sql
-- @purpose Ghi cho hành động `ask-chapy` (phần trả lời AI): lưu câu trả lời + nguồn vào cuộc của CHÍNH học viên (lượt đã giữ chỗ trước bằng api.support_reserve_answer)
-- @sql-object api.support_add_assistant_message
-- @standards SQL-05, SQL-07, SEC-04
-- @change openspec/changes/add-chapy-assistant
create or replace function api.support_add_assistant_message(p_thread uuid, p_body text, p_sources jsonb) returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  perform app.assert_learner();
  if not exists (select 1 from app.support_threads where id = p_thread and user_id = app.current_user_id()) then raise exception 'forbidden' using errcode = '42501'; end if;
  insert into app.support_messages (thread_id, role, body, sources) values (p_thread, 'assistant', left(btrim(p_body), 4000), coalesce(p_sources, '[]'::jsonb));
  update app.support_threads set last_message_at = now() where id = p_thread;
end $$;
