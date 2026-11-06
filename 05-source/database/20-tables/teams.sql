-- @file 05-source/database/20-tables/teams.sql
-- @purpose Bảng app.teams (tổ trong lớp)
-- @sql-object app.teams
-- @standards SQL-03, SQL-06, SQL-11
-- @change openspec/changes/db-data-layer
create table app.teams (
  id          uuid primary key default gen_random_uuid(),
  school_id   uuid not null,
  class_id    uuid not null,
  name        text not null check (length(name) between 1 and 40),
  color_token text not null default 'team-1' check (color_token ~ '^team-[0-9]{1,2}$'),
  unique (class_id, name),
  foreign key (class_id, school_id) references app.classes (id, school_id) on delete cascade
);
