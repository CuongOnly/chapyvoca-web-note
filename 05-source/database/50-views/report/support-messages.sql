-- @file 05-source/database/50-views/report/support-messages.sql
-- @purpose Tin nhắn của các cuộc người xem được (RLS: học viên — cuộc của mình; quản trị — tất cả) + đánh giá của học viên
-- @sql-object report.support_messages
-- @standards SEC-04, SQL-06, ADR-0018
-- @change openspec/changes/add-support-rating
create or replace view report.support_messages as
select m.thread_id, m.id, m.role, m.body, m.sources, m.created_at, m.rating from app.support_messages as m;
