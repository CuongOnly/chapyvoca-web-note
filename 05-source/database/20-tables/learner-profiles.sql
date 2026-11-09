-- @file 05-source/database/20-tables/learner-profiles.sql
-- @purpose Hồ sơ học viên (đăng ký phụ sau lần đăng nhập Google đầu tiên): tên hiển thị, trình độ HSK hiện tại, bạn là ai, mục tiêu, số phút mỗi ngày, ẩn tên trên bảng thi đua — KHÔNG chứa email (S1 ở schema auth)
-- @sql-object app.learner_profiles
-- @standards SEC-04 (RLS theo chính chủ), SQL-03 (CHECK mọi cột), ADR-0017
-- @change openspec/changes/add-google-sign-in
create table app.learner_profiles (
  user_id       text primary key check (length(user_id) between 1 and 64),
  display_name  text not null check (length(btrim(display_name)) between 2 and 40 and display_name !~ '(https?:|www\.|@|<|>)'),
  hsk_level     text not null check (hsk_level in ('0', '1', '2', '3', '4', '5', '6', '7-9')),
  persona       text not null check (persona in ('pupil', 'student', 'teacher', 'worker', 'other')),
  goal          text not null check (goal in ('talk', 'exam', 'work', 'travel', 'culture')),
  daily_minutes smallint not null check (daily_minutes between 5 and 180),
  hide_name     boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
