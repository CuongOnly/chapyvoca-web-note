-- @file 05-source/database/90-tests/api/zh-careers.test.sql
-- @purpose Bản sửa Học theo nghề: chỉ platform_admin lưu/khôi phục (có nhật ký), lưu lại cùng mã thì ghi đè, công khai đọc được, mã nghề sai bị CHECK chặn, khôi phục nghề chưa sửa → 42501, bảng không ghi trực tiếp được
-- @sql-object tests
-- @standards CC-13, TS-03 (synthetic data only), SEC-04
-- @change openspec/changes/add-career-content
reset role;
insert into auth."user" (id, name, email, role, "twoFactorEnabled") values ('adm-cr', 'Quản Trị', 'adm-cr@example.test', 'platform_admin', true);
set role classplay_app;
begin;
select api.begin_admin_request('adm-cr');
select api.admin_set_career('ke-toan', '{"title":"Kế toán"}'::jsonb, '{"lessons":[]}'::jsonb);
select api.admin_set_career('ke-toan', '{"title":"Kế toán – tài chính"}'::jsonb, '{"lessons":[]}'::jsonb);
select pg_temp.expect_error($q$select api.admin_set_career('../x', '{}'::jsonb, '{}'::jsonb)$q$, '23514', 'bad career id refused');
select pg_temp.expect_error($q$select api.admin_set_career('y-te', '[]'::jsonb, '{}'::jsonb)$q$, '23514', 'meta must be an object');
commit;
begin;
select api.begin_admin_request('tea-none');
select pg_temp.expect_error($q$select api.admin_set_career('y-te', '{}'::jsonb, '{}'::jsonb)$q$, '42501', 'non-admin cannot change careers');
commit;
begin;
select api.begin_public_request();
select pg_temp.expect_error($q$insert into app.zh_careers (id, meta, pack, updated_by) values ('x', '{}', '{}', 'x')$q$, '42501', 'app role cannot write the table directly');
select pg_temp.check((select meta ->> 'title' from report.zh_careers where id = 'ke-toan') = 'Kế toán – tài chính', 'public reads the latest version');
commit;
begin;
select api.begin_admin_request('adm-cr');
select api.admin_reset_career('ke-toan');
select pg_temp.expect_error($q$select api.admin_reset_career('ke-toan')$q$, '42501', 'resetting an unedited career is refused');
commit;
reset role;
select pg_temp.check((select count(*) from app.zh_careers) = 0, 'reset removed the edit');
select pg_temp.check((select count(*) from app.admin_audit where action like 'career.%') = 3, 'every change is audited');
