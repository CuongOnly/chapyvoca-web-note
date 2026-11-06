-- @file 05-source/database/30-security/events-append-only.sql
-- @purpose Trigger chặn UPDATE/DELETE/TRUNCATE trên app.events (trừ khi maint.purge_class bật app.purge)
-- @sql-object app.events_guard
-- @standards SQL-08, SEC-07
-- @change openspec/changes/db-data-layer
create function app.events_guard() returns trigger language plpgsql as $$
begin
  if tg_op = 'DELETE' and current_setting('app.purge', true) = 'on' then return old; end if;
  raise exception 'events are append-only (% blocked)', tg_op using errcode = 'P0001';
end $$;
create trigger events_no_update_delete before update or delete on app.events
  for each row execute function app.events_guard();
create trigger events_no_truncate before truncate on app.events
  for each statement execute function app.events_guard();
