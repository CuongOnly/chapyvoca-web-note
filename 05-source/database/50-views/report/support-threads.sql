-- @file 05-source/database/50-views/report/support-threads.sql
-- @purpose Cuộc hỏi đáp: học viên thấy cuộc của mình, quản trị thấy mọi cuộc (RLS) — kèm tên hiển thị học viên (quản trị), tin cuối, cờ chưa đọc; không email
-- @sql-object report.support_threads
-- @standards SEC-01 (không email/id người dùng), SEC-04, SQL-06
-- @change openspec/changes/add-chapy-assistant, openspec/changes/add-support-rating
create or replace view report.support_threads as
select t.id, t.title, t.status, t.unread_admin, t.unread_user, t.last_message_at,
       coalesce(p.display_name, 'Học viên') as learner_name,
       (select left(m.body, 120) from app.support_messages as m where m.thread_id = t.id order by m.id desc limit 1) as preview,
       exists (select 1 from app.support_messages as r where r.thread_id = t.id and r.rating = -1
               and not exists (select 1 from app.support_messages as a where a.thread_id = t.id and a.role = 'admin' and a.id > r.id)) as needs_review
from app.support_threads as t
left join app.learner_profiles as p on p.user_id = t.user_id;
