-- Write API. SECURITY DEFINER + owner without BYPASSRLS + FORCE RLS => the app cannot touch tables,
-- and every statement inside still sees only the current school. search_path pinned against hijacking.
set role classplay_owner;

-- Call first in every request transaction (after Better Auth has verified the user).
create function api.begin_request(p_school uuid, p_user text) returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  perform set_config('app.school_id', p_school::text, true);
  perform set_config('app.user_id', p_user, true);
end $$;

-- A teacher creates a class in their school and becomes its teacher.
create function api.create_class(p_name text, p_grade_band text) returns uuid
language plpgsql security definer set search_path = pg_catalog, app as $$
declare v_id uuid;
begin
  if app.current_user_id() is null or app.current_school() is null then
    raise exception 'no request context' using errcode = '42501';
  end if;
  insert into app.classes (school_id, name, grade_band) values (app.current_school(), p_name, p_grade_band)
  returning id into v_id;
  insert into app.class_teachers (school_id, class_id, user_id) values (app.current_school(), v_id, app.current_user_id());
  return v_id;
end $$;

-- Teacher import file: [{code, fullName, displayName?, birthYear?, team?}] -> upsert. Returns rows written.
create function api.import_roster(p_class uuid, p_rows jsonb) returns integer
language plpgsql security definer set search_path = pg_catalog, app as $$
declare v_school uuid := app.current_school(); v_n integer;
begin
  perform app.assert_teacher(p_class);
  if jsonb_typeof(p_rows) <> 'array' or jsonb_array_length(p_rows) > 80 then
    raise exception 'roster must be an array of at most 80 rows' using errcode = '22023';
  end if;
  insert into app.teams (school_id, class_id, name)
  select distinct v_school, p_class, r.team from jsonb_to_recordset(p_rows) as r(team text)
  where r.team is not null on conflict (class_id, name) do nothing;
  insert into app.students (school_id, class_id, external_code, full_name, display_name, birth_year, team_id)
  select v_school, p_class, r.code, btrim(r."fullName"),
         coalesce(nullif(btrim(r."displayName"), ''), regexp_replace(btrim(r."fullName"), '^.*\s', '')),
         r."birthYear", t.id
  from jsonb_to_recordset(p_rows) as r(code text, "fullName" text, "displayName" text, "birthYear" smallint, team text)
  left join app.teams t on t.class_id = p_class and t.name = r.team
  on conflict (class_id, external_code) do update
    set full_name = excluded.full_name, display_name = excluded.display_name,
        birth_year = excluded.birth_year, team_id = excluded.team_id;
  get diagnostics v_n = row_count;
  return v_n;
end $$;

create function api.start_session(p_class uuid, p_subject text) returns uuid
language plpgsql security definer set search_path = pg_catalog, app as $$
declare v_id uuid;
begin
  perform app.assert_teacher(p_class);
  insert into app.class_sessions (school_id, class_id, subject)
  values (app.current_school(), p_class, p_subject) returning id into v_id;
  return v_id;
end $$;

-- Device sync: [{seq, type, payload, at}] from one device. Re-sending the same batch is a no-op.
create function api.sync_events(p_session uuid, p_device text, p_events jsonb) returns integer
language plpgsql security definer set search_path = pg_catalog, app as $$
declare v_n integer;
begin
  perform app.assert_teacher(app.session_class(p_session));
  if jsonb_typeof(p_events) <> 'array' or jsonb_array_length(p_events) > 500 then
    raise exception 'events must be an array of at most 500 items' using errcode = '22023';
  end if;
  insert into app.events (school_id, session_id, device_id, seq, type, payload, occurred_at)
  select app.current_school(), p_session, p_device, e.seq, e.type, coalesce(e.payload, '{}'::jsonb), e."at"
  from jsonb_to_recordset(p_events) as e(seq bigint, type text, payload jsonb, "at" timestamptz)
  on conflict (device_id, seq) do nothing;
  get diagnostics v_n = row_count;
  return v_n;
end $$;

-- Server-side award (e.g. teacher Console online). Positive-only; returns the event id.
create function api.award_points(p_session uuid, p_team uuid, p_student uuid, p_question text,
                                 p_points integer, p_role text) returns bigint
language plpgsql security definer set search_path = pg_catalog, app as $$
declare v_id bigint;
begin
  perform app.assert_teacher(app.session_class(p_session));
  if p_points is null or p_points < 0 then raise exception 'positive_only' using errcode = 'P0001'; end if;
  if p_role not in ('primary','assist','rebound') then raise exception 'bad role' using errcode = '22023'; end if;
  insert into app.events (school_id, session_id, device_id, seq, type, payload, occurred_at)
  values (app.current_school(), p_session, 'server', nextval('app.server_seq'), 'points.awarded',
          jsonb_build_object('teamId', p_team, 'studentId', p_student, 'questionId', p_question,
                             'points', p_points, 'role', p_role), now())
  returning id into v_id;
  return v_id;
end $$;

-- Undo = append an override that points at (deviceId, seq). Nothing is ever updated.
create function api.undo_event(p_session uuid, p_device text, p_seq bigint, p_reason text) returns bigint
language plpgsql security definer set search_path = pg_catalog, app as $$
declare v_id bigint;
begin
  perform app.assert_teacher(app.session_class(p_session));
  insert into app.events (school_id, session_id, device_id, seq, type, payload, occurred_at)
  values (app.current_school(), p_session, 'server', nextval('app.server_seq'), 'override.applied',
          jsonb_build_object('target', jsonb_build_object('deviceId', p_device, 'seq', p_seq),
                             'reason', left(p_reason, 200)), now())
  returning id into v_id;
  return v_id;
end $$;
