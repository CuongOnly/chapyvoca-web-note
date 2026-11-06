-- @file 05-source/database/20-tables/admin-audit.sql
-- @purpose Bảng app.admin_audit: nhật ký chỉ-thêm mọi thao tác quản trị (ai, làm gì, lúc nào)
-- @sql-object app.admin_audit
-- @standards SQL-11, SEC-04, ADR-0013
-- @change openspec/changes/add-admin-console
create table app.admin_audit (
  id     bigint generated always as identity primary key,
  actor  text not null check (length(actor) between 1 and 64),
  action text not null check (action ~ '^[a-z]+(\.[a-z]+){1,2}$'),
  target text not null check (length(target) between 1 and 120),
  detail jsonb not null default '{}'::jsonb check (pg_column_size(detail) <= 8192),
  at     timestamptz not null default now()
);
create index admin_audit_at_idx on app.admin_audit (at desc);
