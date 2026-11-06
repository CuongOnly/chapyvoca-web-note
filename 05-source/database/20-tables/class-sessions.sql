-- @file 05-source/database/20-tables/class-sessions.sql
-- @purpose Bảng app.class_sessions (một tiết học)
-- @sql-object app.class_sessions
-- @standards SQL-03, SQL-06, SQL-11
-- @change openspec/changes/db-data-layer
create table app.class_sessions (
  id         uuid primary key default gen_random_uuid(),
  school_id  uuid not null,
  class_id   uuid not null,
  subject    text not null check (subject in ('math','literature','english','history','physics','chemistry')),
  started_at timestamptz not null default now(),
  foreign key (class_id, school_id) references app.classes (id, school_id) on delete cascade
);
