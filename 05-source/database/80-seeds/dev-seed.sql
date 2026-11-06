-- @file 05-source/database/80-seeds/dev-seed.sql
-- @purpose Dữ liệu dev tổng hợp: 2 trường, mỗi trường 1 giáo viên + 1 lớp, tên giả (chỉ chạy với db:apply --seed)
-- @sql-object seed
-- @standards TS-03 (synthetic data only)
-- @change openspec/changes/db-data-layer
do $$ declare v_school uuid; v_class uuid; begin
  v_school := maint.create_school('Trường Thử Nghiệm A');
  perform api.begin_request(v_school, 'dev-teacher-a');
  v_class := api.create_class('2A', 'g1-2');
  perform api.import_roster(v_class, '[{"code":"01","fullName":"Lê Gia Bảo","team":"Cá Heo"},
    {"code":"02","fullName":"Phạm Ngọc Hân","team":"Lá Non"},{"code":"03","fullName":"Đỗ Minh Quân","team":"Cá Heo"}]');
  v_school := maint.create_school('Trường Thử Nghiệm B');
  perform api.begin_request(v_school, 'dev-teacher-b');
  v_class := api.create_class('5C', 'g3-5');
  perform api.import_roster(v_class, '[{"code":"01","fullName":"Vũ Thanh Tâm","team":"Mặt Trời"}]');
end $$;
