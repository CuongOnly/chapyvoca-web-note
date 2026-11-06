-- @file 05-source/database/20-tables/events.sql
-- @purpose Bảng app.events (nhật ký chỉ-thêm; khoá đồng bộ idempotent theo trường + thiết bị + seq; điểm chỉ dương)
-- @sql-object app.events
-- @standards SQL-03, SQL-06, SQL-11, ALG (idempotent sync)
-- @change openspec/changes/db-data-layer
create sequence app.server_seq;
create table app.events (
  id          bigint generated always as identity primary key,
  school_id   uuid not null references app.schools,
  session_id  uuid not null references app.class_sessions on delete cascade,
  device_id   text not null check (length(device_id) between 1 and 64),
  seq         bigint not null check (seq >= 0),
  type        text not null check (type in ('attendance.set','draw.made','question.shown','answer.judged',
                'points.awarded','pass.granted','pass.used','lifeline.used','override.applied','game.started','game.finished')),
  payload     jsonb not null default '{}'::jsonb check (jsonb_typeof(payload) = 'object' and pg_column_size(payload) <= 4096),
  occurred_at timestamptz not null,
  recorded_at timestamptz not null default now(),
  unique (school_id, device_id, seq),
  constraint points_positive_only check (
    type <> 'points.awarded' or (payload ? 'points' and payload->>'points' ~ '^[0-9]{1,4}$'))
);
create index events_session_idx on app.events (session_id, occurred_at);
