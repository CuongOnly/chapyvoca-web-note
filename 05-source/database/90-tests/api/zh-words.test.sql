-- @file 05-source/database/90-tests/api/zh-words.test.sql
-- @purpose Từ điển admin: chỉ platform_admin thêm/sửa/xoá (có nhật ký), công khai đọc được, giá trị sai bị CHECK chặn, xoá từ không có → 42501
-- @sql-object tests
-- @standards CC-13, TS-03 (synthetic data only), SEC-04
-- @change openspec/changes/zh-learning-plus
reset role;
insert into auth."user" (id, name, email, role, "twoFactorEnabled") values ('adm-zh', 'Quản Trị', 'adm-zh@example.test', 'platform_admin', true);
set role classplay_app;
begin;
select api.begin_admin_request('adm-zh');
select api.admin_set_word('熊猫', 'xióngmāo', 'gấu trúc', 'Danh từ', 'Hùng miêu');
select api.admin_set_word('熊猫', 'xióngmāo', 'gấu trúc (con vật)', 'Danh từ', 'Hùng miêu');
select pg_temp.expect_error($q$select api.admin_set_word('<b>', 'x', 'y', '', '')$q$, '23514', 'non-Chinese key refused');
commit;
begin;
select api.begin_admin_request('tea-none');
select pg_temp.expect_error($q$select api.admin_set_word('老虎', 'lǎohǔ', 'con hổ', '', '')$q$, '42501', 'non-admin cannot add words');
commit;
begin;
select api.begin_public_request();
select pg_temp.expect_error($q$select api.admin_set_word('老虎', 'lǎohǔ', 'con hổ', '', '')$q$, '42501', 'public request cannot add words');
select pg_temp.expect_error($q$insert into app.zh_words (zh, pinyin, meaning, updated_by) values ('老虎', 'lǎohǔ', 'con hổ', 'x')$q$, '42501', 'app role cannot write the table directly');
commit;
begin;
select api.begin_public_request();
select pg_temp.check((select meaning from report.zh_words where zh = '熊猫') = 'gấu trúc (con vật)', 'public reads the latest word');
commit;
begin;
select api.begin_admin_request('adm-zh');
select api.admin_delete_word('熊猫');
select pg_temp.expect_error($q$select api.admin_delete_word('熊猫')$q$, '42501', 'deleting a missing word is refused');
commit;
reset role;
select pg_temp.check((select count(*) from app.admin_audit where action like 'word.%') = 3, 'every change is audited');
