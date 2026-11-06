-- @file 05-source/database/90-tests/api/translations.test.sql
-- @purpose Danh mục bản dịch: đăng khoá code (mới/thay đổi/biến mất → obsolete, tiếng Anh đã dịch không bị ghi đè), chỉ admin sửa, nhập Excel trong một giao dịch, công khai chỉ thấy bản dịch đang dùng
-- @sql-object tests
-- @standards CC-13, TS-03 (synthetic data only), SEC-04
-- @change openspec/changes/add-translation-manager
reset role;
insert into auth."user" (id, name, email, role, "twoFactorEnabled") values ('adm-i18n', 'Quản Trị', 'adm-i18n@example.test', 'platform_admin', true);
select maint.publish_code_messages('[{"key":"console.next","vi":"Tiếp","en":"","params":[]},{"key":"console.hello","vi":"Chào {name}","en":"Hello {name}","params":["name"]}]');
select pg_temp.check((select count(*) from app.i18n_messages where en = '') = 1, 'new code key listed with empty English');
set role classplay_app;
begin;
select api.begin_admin_request('adm-i18n');
select api.set_message_en('console.next', 'Next');
select pg_temp.check(api.apply_message_import('[{"key":"console.hello","en":"Hi {name}"},{"key":"nope.key","en":"x"}]') = 1, 'import applies known keys only');
commit;
begin;
select api.begin_admin_request('tea-none');
select pg_temp.expect_error($q$select api.set_message_en('console.next', 'Go')$q$, '42501', 'non-admin cannot translate');
commit;
reset role;
select maint.publish_code_messages('[{"key":"console.next","vi":"Tiếp theo","en":"","params":[]}]');
select pg_temp.check((select en from app.i18n_messages where key = 'console.next') = 'Next', 'deploy never overwrites a translation');
select pg_temp.check((select status from app.i18n_messages where key = 'console.hello') = 'obsolete', 'removed code key becomes obsolete');
set role classplay_app;
begin;
select api.begin_public_request();
select pg_temp.check((select count(*) from report.i18n_published) = 1, 'public sees only active translated keys');
select pg_temp.check((select i18n_version from report.i18n_version) > 0, 'catalog version moves');
commit;
