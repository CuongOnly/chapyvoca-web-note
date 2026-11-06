-- @file 05-source/database/20-tables/classes.sql
-- @purpose Bảng app.classes (lớp thuộc một trường)
-- @sql-object app.classes
-- @standards SQL-03, SQL-06, SQL-11, SQL-14
-- @change openspec/changes/db-data-layer
create table app.classes (
  id         uuid primary key default gen_random_uuid(),
  school_id  uuid not null references app.schools,
  name       text not null check (length(name) between 1 and 60),
  grade_band text not null check (grade_band in ('preschool','g1-2','g3-5','g6-9','g10-11')),
  unique (id, school_id)
);
