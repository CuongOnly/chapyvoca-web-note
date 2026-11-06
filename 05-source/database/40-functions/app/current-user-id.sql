-- @file 05-source/database/40-functions/app/current-user-id.sql
-- @purpose Trợ giúp nội bộ app.current_user_id(): người dùng của yêu cầu hiện tại (id Better Auth)
-- @sql-object app.current_user_id()
-- @standards SQL-05
-- @change openspec/changes/db-data-layer
create or replace function app.current_user_id() returns text language sql stable as
$$ select nullif(current_setting('app.user_id', true), '') $$;
