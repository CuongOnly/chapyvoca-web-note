-- @file 05-source/database/50-views/report/assistant-settings.sql
-- @purpose Cài đặt trợ lý Chapy (một dòng) + số câu AI học viên đang gọi đã dùng hôm nay
-- @sql-object report.assistant_settings
-- @standards SEC-01 (không email/id người dùng), SEC-04, SQL-06
-- @change openspec/changes/add-chapy-assistant
create or replace view report.assistant_settings as
select s.enabled, s.model, s.extra, s.daily_quota, app.assistant_used_today() as used_today from app.assistant_settings as s where s.id = 1;
