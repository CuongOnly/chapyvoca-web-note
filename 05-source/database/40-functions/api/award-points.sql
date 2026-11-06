-- @file 05-source/database/40-functions/api/award-points.sql
-- @purpose Ghi cho hành động `award-points`: cộng điểm từ server (chỉ dương), trả id sự kiện
-- @sql-object api.award_points
-- @standards SQL-05, SEC-04, rule 6 (positive-only)
-- @change openspec/changes/db-data-layer
create or replace function api.award_points(p_session uuid, p_team uuid, p_student uuid, p_question text,
                                            p_points integer, p_role text) returns bigint
language plpgsql security definer set search_path = pg_catalog, app as $$
declare v_id bigint;
begin
  perform app.assert_teacher(app.session_class(p_session));
  if p_points is null or p_points < 0 or p_points > 9999 then raise exception 'positive_only' using errcode = 'P0001'; end if;
  if p_role is null or p_role not in ('primary','assist','rebound') then raise exception 'bad role' using errcode = '22023'; end if;
  insert into app.events (school_id, session_id, device_id, seq, type, payload, occurred_at)
  values (app.current_school(), p_session, 'server', nextval('app.server_seq'), 'points.awarded',
          jsonb_build_object('teamId', p_team, 'studentId', p_student, 'questionId', left(p_question, 80),
                             'points', p_points, 'role', p_role), now())
  returning id into v_id;
  return v_id;
end $$;
