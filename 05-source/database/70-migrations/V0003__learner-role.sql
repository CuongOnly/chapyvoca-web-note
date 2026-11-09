-- @file 05-source/database/70-migrations/V0003__learner-role.sql
-- @purpose Vai trò "learner" (học viên đăng ký bằng Google — ADR-0017): thêm vào CHECK của auth."user".role; mặc định của cột thành learner (giáo viên/quản trị luôn được tạo với vai trò ghi rõ)
-- @sql-object auth."user".role
-- @standards SEC-04 (vai trò đóng mặc định ở mức thấp nhất), SQL-03
-- @change openspec/changes/add-google-sign-in
alter table auth."user" drop constraint if exists user_role_check;
alter table auth."user" add constraint user_role_check check (role in ('learner', 'teacher', 'school_admin', 'platform_admin'));
alter table auth."user" alter column role set default 'learner';
