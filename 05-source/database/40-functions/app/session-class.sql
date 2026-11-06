-- @file 05-source/database/40-functions/app/session-class.sql
-- @purpose Trợ giúp nội bộ app.session_class(session): lớp của một tiết học
-- @sql-object app.session_class(uuid)
-- @standards SQL-05
-- @change openspec/changes/db-data-layer
create or replace function app.session_class(p_session uuid) returns uuid language sql stable as
$$ select class_id from app.class_sessions where id = p_session $$;
