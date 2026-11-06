-- @file 05-source/database/40-functions/api/undo-event.sql
-- @purpose Ghi cho hành động `undo-event`: hoàn tác = THÊM sự kiện override.applied trỏ tới (deviceId, seq); không sửa gì
-- @sql-object api.undo_event
-- @standards SQL-05, SEC-04, SQL-08
-- @change openspec/changes/db-data-layer
create or replace function api.undo_event(p_session uuid, p_device text, p_seq bigint, p_reason text) returns bigint
language plpgsql security definer set search_path = pg_catalog, app as $$
declare v_id bigint;
begin
  perform app.assert_teacher(app.session_class(p_session));
  insert into app.events (school_id, session_id, device_id, seq, type, payload, occurred_at)
  values (app.current_school(), p_session, 'server', nextval('app.server_seq'), 'override.applied',
          jsonb_build_object('target', jsonb_build_object('deviceId', p_device, 'seq', p_seq),
                             'reason', left(coalesce(p_reason, ''), 200)), now())
  returning id into v_id;
  return v_id;
end $$;
