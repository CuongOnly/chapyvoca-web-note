-- @file 05-source/database/20-tables/schools.sql
-- @purpose Bảng app.schools (một trường = một tenant)
-- @sql-object app.schools
-- @standards SQL-03, SQL-06
-- @change openspec/changes/db-data-layer
create table app.schools (
  id   uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 200)
);
