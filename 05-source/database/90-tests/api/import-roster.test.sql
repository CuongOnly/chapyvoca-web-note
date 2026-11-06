-- @file 05-source/database/90-tests/api/import-roster.test.sql
-- @purpose import-roster: upsert theo mã, tên gọi mặc định = tên riêng, tối đa 80 dòng
-- @sql-object tests
-- @standards CC-13, TS-03 (synthetic data only)
-- @change openspec/changes/db-data-layer
select pg_temp.fixture('ir');
set role classplay_app;
begin;
select api.begin_request(pg_temp.v('ir_school')::uuid, 'teacher-ir');
select pg_temp.check(api.import_roster(pg_temp.v('ir_class')::uuid,
  '[{"code":"01","fullName":"Nguyễn Thuỳ Ái Nhiên","team":"Cá Heo"},{"code":"03","fullName":"Lý Hải Đăng"}]') = 2,
  'roster import upserts 2 rows');
select pg_temp.check((select student_count from report.classes where class_id = pg_temp.v('ir_class')::uuid) = 3, 're-import keeps codes unique (3 students)');
select pg_temp.check((select count(*) from report.student_calls where display_name in ('Nhiên', 'Bin', 'Đăng')) = 3, 'display name defaults to the given name');
select pg_temp.expect_error(format('select api.import_roster(%L, %L)', pg_temp.v('ir_class'),
  (select jsonb_agg(jsonb_build_object('code', g::text, 'fullName', 'Học Sinh ' || g)) from generate_series(1, 81) as g)),
  '22023', 'roster of 81 rows is rejected');
select pg_temp.check((select count(*) from report.class_roster where class_id = pg_temp.v('ir_class')::uuid and external_code = '02' and team_name = 'Lá Non') = 1, 'class roster maps codes to server ids and teams');
commit;
begin;
select api.begin_request(pg_temp.v('ir_school')::uuid, 'other-teacher');
select pg_temp.check((select count(*) from report.class_roster where class_id = pg_temp.v('ir_class')::uuid) = 0, 'roster hidden from other teachers of the school');
commit;
