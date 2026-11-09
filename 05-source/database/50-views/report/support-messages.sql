-- @file 05-source/database/50-views/report/support-messages.sql
-- @purpose Tin nhắn của các cuộc người xem được (RLS: chính chủ hoặc quản trị)
-- @sql-object report.support_messages
-- @standards SEC-01 (không email/id người dùng), SEC-04, SQL-06
-- @change openspec/changes/add-chapy-assistant
create or replace view report.support_messages as
select m.thread_id, m.id, m.role, m.body, m.sources, m.created_at from app.support_messages as m;
