-- @file 05-source/database/20-tables/students.sql
-- @purpose Bảng app.students (dữ liệu S2: tên, năm sinh, tổ — nội bộ, không phải bí mật)
-- @sql-object app.students
-- @standards SQL-03, SQL-06, SQL-11, SQL-14
-- @change openspec/changes/db-data-layer
create table app.students (
  id            uuid primary key default gen_random_uuid(),
  school_id     uuid not null,
  class_id      uuid not null,
  external_code text not null check (length(external_code) between 1 and 40),
  full_name     text not null check (length(full_name) between 1 and 120),
  display_name  text not null check (length(display_name) between 1 and 40),
  birth_year    smallint check (birth_year between 2005 and 2030),
  team_id       uuid references app.teams on delete set null,
  avatar_id     text not null default 'default' check (length(avatar_id) <= 40),
  unique (class_id, external_code),
  foreign key (class_id, school_id) references app.classes (id, school_id) on delete cascade
);
