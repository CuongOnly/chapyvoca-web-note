set role classplay_owner;

-- Platform onboarding of a school (run by an operator job, not by teachers).
create function maint.create_school(p_name text) returns uuid
language plpgsql security definer set search_path = pg_catalog, app as $$
declare v_id uuid := gen_random_uuid();
begin
  perform set_config('app.school_id', v_id::text, true);
  insert into app.schools (id, name) values (v_id, p_name);
  return v_id;
end $$;

-- Term-end deletion (Law 91/2025 basic duty). Only classplay_maint may CALL it.
create procedure maint.purge_class(p_school uuid, p_class uuid)
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  perform set_config('app.school_id', p_school::text, true);
  perform set_config('app.purge', 'on', true);
  delete from app.events where session_id in (select id from app.class_sessions where class_id = p_class);
  delete from app.class_sessions where class_id = p_class;
  delete from app.students where class_id = p_class;
  delete from app.teams where class_id = p_class;
end $$;

-- Functions are EXECUTE-able by PUBLIC by default: revoke, then grant narrowly.
revoke execute on all functions in schema api, app, maint from public;
revoke execute on all procedures in schema maint from public;
grant usage on schema api, report to classplay_app;
grant execute on all functions in schema api to classplay_app;
grant select on all tables in schema report to classplay_app;
-- RLS policy expressions are permission-checked as the querying role, so the app needs these two
-- read-only context helpers (they only read app.school_id / app.user_id settings).
grant usage on schema app to classplay_app;
grant execute on function app.current_school(), app.current_user_id() to classplay_app;
grant usage on schema maint to classplay_maint;
grant execute on procedure maint.purge_class(uuid, uuid) to classplay_maint;
grant execute on function maint.create_school(text) to classplay_maint;
alter default privileges in schema api revoke execute on functions from public;
alter default privileges in schema maint revoke execute on functions from public;
