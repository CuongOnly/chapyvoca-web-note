-- @file 05-source/database/40-functions/api/support-add-user-message.sql
-- @purpose Ghi cho hành động `ask-chapy` (phần câu hỏi): học viên gửi tin vào cuộc của mình, hoặc mở cuộc mới (p_thread null, tiêu đề = 60 ký tự đầu); tối đa 200 câu hỏi mỗi ngày — trả id cuộc
-- @sql-object api.support_add_user_message
-- @standards SQL-05, SQL-07, SEC-04
-- @change openspec/changes/add-chapy-assistant
create or replace function api.support_add_user_message(p_thread uuid, p_body text) returns uuid
language plpgsql security definer set search_path = pg_catalog, app as $$
declare v_thread uuid := p_thread;
begin
  perform app.assert_learner();
  if (select count(*) from app.support_messages as m join app.support_threads as t on t.id = m.thread_id
      where t.user_id = app.current_user_id() and m.role = 'user' and m.created_at >= (date_trunc('day', (now() at time zone 'Asia/Ho_Chi_Minh')) at time zone 'Asia/Ho_Chi_Minh')) >= 200 then
    raise exception 'daily message cap' using errcode = '54000';
  end if;
  if v_thread is null then
    insert into app.support_threads (user_id, title) values (app.current_user_id(), left(btrim(p_body), 60)) returning id into v_thread;
  elsif not exists (select 1 from app.support_threads where id = v_thread and user_id = app.current_user_id()) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  insert into app.support_messages (thread_id, role, body) values (v_thread, 'user', btrim(p_body));
  update app.support_threads set last_message_at = now(), unread_admin = (status = 'needs_human') where id = v_thread;
  return v_thread;
end $$;
