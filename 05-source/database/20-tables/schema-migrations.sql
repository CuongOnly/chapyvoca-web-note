-- @file 05-source/database/20-tables/schema-migrations.sql
-- @purpose Sổ ghi các file một-lần đã áp (tên + sha256) để db:apply không chạy lại và phát hiện file đã sửa
-- @sql-object app.schema_migrations
-- @standards SQL-03
-- @change openspec/changes/db-data-layer
create table if not exists app.schema_migrations (
  file       text primary key,
  sha256     text not null check (length(sha256) = 64),
  applied_at timestamptz not null default now()
);
