-- @file 05-source/database/70-migrations/V0008__zh-careers.sql
-- @purpose Nội dung "Học theo nghề nghiệp" do quản trị cập nhật (owner 2026-11-18: "sau này phần này sẽ được update thường xuyên"): mỗi dòng = BẢN SỬA của một nghề, đè lên gói tĩnh /packs/zh/careers cùng mã (nghề chưa sửa vẫn dùng gói tĩnh; mã mới = nghề mới, xếp sau). `meta` = tên, biểu tượng, màu, cấp, danh sách bài; `pack` = bài đầy đủ — cả hai đã kiểm Zod ở server. RLS: ai cũng đọc (nội dung học không bí mật), chỉ platform_admin ghi/xoá qua api.*.
-- @sql-object app.zh_careers
-- @standards SQL-03, SEC-04, ADR-0015
-- @change openspec/changes/add-career-content
create table app.zh_careers (
  id         text primary key check (id ~ '^[a-z0-9-]{1,40}$'),
  meta       jsonb not null check (jsonb_typeof(meta) = 'object' and octet_length(meta::text) <= 100000),
  pack       jsonb not null check (jsonb_typeof(pack) = 'object' and octet_length(pack::text) <= 4000000),
  created_at timestamptz not null default now(),
  updated_by text not null check (length(updated_by) between 1 and 64),
  updated_at timestamptz not null default now()
);
alter table app.zh_careers enable row level security;
alter table app.zh_careers force row level security;
create policy read_all on app.zh_careers for select using (true);
create policy admin_insert on app.zh_careers for insert with check (app.is_platform_admin());
create policy admin_update on app.zh_careers for update using (app.is_platform_admin()) with check (app.is_platform_admin());
create policy admin_delete on app.zh_careers for delete using (app.is_platform_admin());
