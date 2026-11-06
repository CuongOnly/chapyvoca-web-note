-- @file 05-source/database/40-functions/api/sync-events.sql
-- @purpose Ghi cho hành động `sync-events`: lô [{seq, type, payload, at}] của một thiết bị (≤ 500); gửi lại cùng lô = không thêm gì
-- @sql-object api.sync_events
-- @standards SQL-05, SQL-07, SEC-04, ALG (idempotent sync)
-- @change openspec/changes/db-data-layer
create or replace function api.sync_events(p_session uuid, p_device text, p_events jsonb) returns integer
language plpgsql security definer set search_path = pg_catalog, app as $$
declare v_n integer;
begin
  perform app.assert_teacher(app.session_class(p_session));
  if jsonb_typeof(p_events) is distinct from 'array' or jsonb_array_length(p_events) > 500 then
    raise exception 'events must be an array of at most 500 items' using errcode = '22023';
  end if;
  if p_device = 'server' then raise exception 'reserved device id' using errcode = '22023'; end if;
  insert into app.events (school_id, session_id, device_id, seq, type, payload, occurred_at)
  select app.current_school(), p_session, p_device, e.seq, e.type, coalesce(e.payload, '{}'::jsonb), e."at"
  from jsonb_to_recordset(p_events) as e(seq bigint, type text, payload jsonb, "at" timestamptz)
  on conflict (school_id, device_id, seq) do nothing;
  get diagnostics v_n = row_count;
  return v_n;
end $$;
