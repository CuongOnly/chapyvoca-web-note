-- @file 05-source/database/50-views/report/zh-careers.sql
-- @purpose View đọc công khai: bản sửa nội dung Học theo nghề nghiệp của quản trị (đè lên gói tĩnh cùng mã; nghề mới xếp theo lúc tạo)
-- @sql-object report.zh_careers
-- @standards SQL-09, ADR-0015
-- @change openspec/changes/add-career-content
create or replace view report.zh_careers as
select c.id, c.meta, c.pack, c.created_at, c.updated_by, c.updated_at from app.zh_careers as c order by c.created_at, c.id;
