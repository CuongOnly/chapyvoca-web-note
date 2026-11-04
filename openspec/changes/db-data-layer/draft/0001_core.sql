-- ClassPlay data layer v1 (ADR-0006). Tables in `app` (never granted), writes via `api.*` functions,
-- reads via `report.*` views, term-end jobs via `maint.*` procedures. Every tenant table: RLS ENABLE + FORCE.
set role classplay_owner;

create schema app;    create schema api;    create schema report;    create schema maint;
revoke all on schema app, api, report, maint from public;

-- ───────── tenant context (set per request by api.begin_request) ─────────
create function app.current_school() returns uuid language sql stable as
$$ select nullif(current_setting('app.school_id', true), '')::uuid $$;
create function app.current_user_id() returns text language sql stable as
$$ select nullif(current_setting('app.user_id', true), '') $$;

-- ───────── tables (S2 class data; accounts live in Better Auth tables) ─────────
create table app.schools (
  id   uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 200)
);
create table app.classes (
  id         uuid primary key default gen_random_uuid(),
  school_id  uuid not null references app.schools,
  name       text not null check (length(name) between 1 and 60),
  grade_band text not null check (grade_band in ('preschool','g1-2','g3-5','g6-9','g10-11')),
  unique (id, school_id)
);
create table app.class_teachers (
  school_id uuid not null,
  class_id  uuid not null,
  user_id   text not null,                       -- Better Auth user id
  primary key (class_id, user_id),
  foreign key (class_id, school_id) references app.classes (id, school_id) on delete cascade
);
create table app.teams (
  id          uuid primary key default gen_random_uuid(),
  school_id   uuid not null,
  class_id    uuid not null,
  name        text not null check (length(name) between 1 and 40),
  color_token text not null default 'team-1',
  unique (class_id, name),
  foreign key (class_id, school_id) references app.classes (id, school_id) on delete cascade
);
create table app.students (
  id            uuid primary key default gen_random_uuid(),
  school_id     uuid not null,
  class_id      uuid not null,
  external_code text not null check (length(external_code) between 1 and 40), -- code from the teacher's import file
  full_name     text not null check (length(full_name) between 1 and 120),
  display_name  text not null check (length(display_name) between 1 and 40),
  birth_year    smallint check (birth_year between 2005 and 2030),
  team_id       uuid references app.teams on delete set null,
  avatar_id     text not null default 'default',
  unique (class_id, external_code),
  foreign key (class_id, school_id) references app.classes (id, school_id) on delete cascade
);
create table app.class_sessions (
  id         uuid primary key default gen_random_uuid(),
  school_id  uuid not null,
  class_id   uuid not null,
  subject    text not null check (subject in ('math','literature','english','history','physics','chemistry')),
  started_at timestamptz not null default now(),
  foreign key (class_id, school_id) references app.classes (id, school_id) on delete cascade
);
create sequence app.server_seq;
create table app.events (
  id          bigint generated always as identity primary key,
  school_id   uuid not null references app.schools,
  session_id  uuid not null references app.class_sessions on delete cascade,
  device_id   text not null check (length(device_id) between 1 and 64),
  seq         bigint not null check (seq >= 0),
  type        text not null check (type in ('attendance.set','draw.made','question.shown','answer.judged',
                'points.awarded','pass.granted','pass.used','lifeline.used','override.applied','game.started','game.finished')),
  payload     jsonb not null default '{}'::jsonb check (jsonb_typeof(payload) = 'object'),
  occurred_at timestamptz not null,
  recorded_at timestamptz not null default now(),
  unique (device_id, seq),                                   -- idempotent sync key
  constraint points_positive_only check (
    type <> 'points.awarded' or (payload ? 'points' and payload->>'points' ~ '^[0-9]{1,4}$'))
);
create index events_session_idx on app.events (session_id, occurred_at);

-- ───────── append-only guard ─────────
create function app.events_guard() returns trigger language plpgsql as $$
begin
  if tg_op = 'DELETE' and current_setting('app.purge', true) = 'on' then return old; end if;
  raise exception 'events are append-only (% blocked)', tg_op using errcode = 'P0001';
end $$;
create trigger events_no_update_delete before update or delete on app.events
  for each row execute function app.events_guard();
create trigger events_no_truncate before truncate on app.events
  for each statement execute function app.events_guard();

-- ───────── row-level security: one school per request ─────────
do $$ declare t text; begin
  foreach t in array array['classes','class_teachers','teams','students','class_sessions','events'] loop
    execute format('alter table app.%I enable row level security', t);
    execute format('alter table app.%I force row level security', t);
    execute format('create policy tenant on app.%I using (school_id = app.current_school())
                    with check (school_id = app.current_school())', t);
  end loop;
end $$;
alter table app.schools enable row level security;
alter table app.schools force row level security;
create policy tenant on app.schools using (id = app.current_school());

-- ───────── helpers ─────────
create function app.assert_teacher(p_class uuid) returns void language plpgsql stable as $$
begin
  if not exists (select 1 from app.class_teachers
                 where class_id = p_class and user_id = app.current_user_id()) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
end $$;
create function app.session_class(p_session uuid) returns uuid language sql stable as
$$ select class_id from app.class_sessions where id = p_session $$;
