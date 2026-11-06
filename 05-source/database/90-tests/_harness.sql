-- @file 05-source/database/90-tests/_harness.sql
-- @purpose Trợ giúp test: pg_temp.ok/check/expect_error/v/fixture; kết quả ghi vào biến phiên t.ok (bộ chạy đọc lại, không cần psql)
-- @sql-object tests
-- @standards CC-13, TS-03 (synthetic data only)
-- @change openspec/changes/db-data-layer
create or replace function pg_temp.ok(p_label text) returns void language plpgsql as $$
begin
  perform set_config('t.ok', coalesce(current_setting('t.ok', true), '') || p_label || chr(10), false);
end $$;

create or replace function pg_temp.check(p_ok boolean, p_label text) returns void language plpgsql as $$
begin
  if not coalesce(p_ok, false) then raise exception 'FAIL: %', p_label; end if;
  perform pg_temp.ok(p_label);
end $$;

-- Chạy p_sql và mong đợi đúng SQLSTATE p_state.
create or replace function pg_temp.expect_error(p_sql text, p_state text, p_label text) returns void language plpgsql as $$
begin
  begin
    execute p_sql;
  exception when others then
    if sqlstate <> p_state then raise exception 'FAIL (% instead of %): % — %', sqlstate, p_state, p_label, sqlerrm; end if;
    perform pg_temp.ok(p_label);
    return;
  end;
  raise exception 'FAIL (no error): %', p_label;
end $$;

-- Giá trị đã lưu bởi fixture: pg_temp.v('ab_school').
create or replace function pg_temp.v(p_key text) returns text language sql stable as
$$ select current_setting('t.' || p_key) $$;

-- Một trường + giáo viên 'teacher-<tag>' + lớp + 2 học sinh (tên giả) ở 2 tổ + một tiết học. Chạy bằng superuser của bộ test.
create or replace function pg_temp.fixture(p_tag text) returns void language plpgsql as $$
declare v_school uuid; v_class uuid; v_sess uuid; v_team uuid;
begin
  v_school := maint.create_school('Trường ' || p_tag);
  perform api.begin_request(v_school, 'teacher-' || p_tag);
  v_class := api.create_class('Lớp ' || p_tag, 'g1-2');
  perform api.import_roster(v_class, '[{"code":"01","fullName":"Nguyễn Thuỳ Ái Nhiên","birthYear":2019,"team":"Cá Heo"},
    {"code":"02","fullName":"Trần Minh Khôi","displayName":"Bin","team":"Lá Non"}]');
  v_sess := api.start_session(v_class, 'math');
  select id into v_team from app.teams where class_id = v_class and name = 'Cá Heo';
  perform set_config('t.' || p_tag || '_school', v_school::text, false);
  perform set_config('t.' || p_tag || '_class', v_class::text, false);
  perform set_config('t.' || p_tag || '_sess', v_sess::text, false);
  perform set_config('t.' || p_tag || '_team', v_team::text, false);
end $$;
