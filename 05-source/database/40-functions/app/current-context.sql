-- @file 05-source/database/40-functions/app/current-context.sql
-- @purpose Trợ giúp nội bộ app.current_school(): trường của yêu cầu hiện tại (đặt bởi api.begin_request)
-- @sql-object app.current_school()
-- @standards SQL-05
-- @change openspec/changes/db-data-layer
create or replace function app.current_school() returns uuid language sql stable as
$$ select nullif(current_setting('app.school_id', true), '')::uuid $$;
