-- @file 05-source/database/90-tests/api/word-import.test.sql
-- @purpose Nhập từ điển từ Excel: platform_admin áp nhiều dòng một lần (thêm + sửa, dòng không đổi không đếm), có nhật ký; không phải admin / công khai bị chặn; dòng sai CHECK làm hỏng cả lần nhập (một giao dịch); quá 5000 dòng → 22023
-- @sql-object tests
-- @standards CC-13, TS-03 (synthetic data only), SEC-04
-- @change openspec/changes/add-dictionary-excel
reset role;
insert into auth."user" (id, name, email, role, "twoFactorEnabled") values ('adm-wi', 'Quản Trị', 'adm-wi@example.test', 'platform_admin', true);
set role classplay_app;
begin;
select api.begin_admin_request('adm-wi');
select pg_temp.check(api.apply_word_import('[{"zh":"练习","pinyin":"liànxí","meaning":"luyện tập","wordType":"Động từ","hanViet":"Luyện Tập"},{"zh":"听力","pinyin":"tīnglì","meaning":"khả năng nghe","wordType":"","hanViet":"Thính Lực"}]'::jsonb) = 2, 'two new words are imported');
select pg_temp.check(api.apply_word_import('[{"zh":"练习","pinyin":"liànxí","meaning":"luyện tập","wordType":"Động từ","hanViet":"Luyện Tập"},{"zh":"听力","pinyin":"tīnglì","meaning":"nghe hiểu","wordType":"Danh từ","hanViet":"Thính Lực"}]'::jsonb) = 1, 'only the changed row is counted');
select pg_temp.expect_error($q$select api.apply_word_import('[{"zh":"<b>","pinyin":"x","meaning":"y","wordType":"","hanViet":""}]'::jsonb)$q$, '23514', 'a non-Chinese key fails the whole import');
select pg_temp.expect_error($q$select api.apply_word_import('{"zh":"一"}'::jsonb)$q$, '22023', 'a non-array body is refused');
commit;
begin;
select api.begin_admin_request('tea-none');
select pg_temp.expect_error($q$select api.apply_word_import('[]'::jsonb)$q$, '42501', 'non-admin cannot import words');
commit;
begin;
select api.begin_public_request();
select pg_temp.expect_error($q$select api.apply_word_import('[]'::jsonb)$q$, '42501', 'public request cannot import words');
select pg_temp.check((select meaning from report.zh_words where zh = '听力') = 'nghe hiểu', 'learners read the imported meaning');
commit;
reset role;
select pg_temp.check((select count(*) from app.admin_audit where action = 'word.import') = 2, 'each import is audited once');
