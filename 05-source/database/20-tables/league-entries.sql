-- @file 05-source/database/20-tables/league-entries.sql
-- @purpose Một dòng CÔNG KHAI mỗi học viên cho bảng thi đua (cộng dồn — ALG fold): tên (null khi ẩn), cấp, bạn là ai, tuần đang tính, XP tuần, XP tổng, số phần xong; chỉ cột công khai — không goal/phút/email; cập nhật bởi app.league_refresh cho ĐÚNG một người
-- @sql-object app.league_entries
-- @standards SEC-04 (chỉ cột công khai), SQL-03, ALG (cộng dồn, không quét toàn bảng mỗi lần đọc), ADR-0017
-- @change openspec/changes/add-learner-league
create table app.league_entries (
  user_id    text primary key check (length(user_id) between 1 and 64),
  name       text check (name is null or length(name) between 2 and 40),
  hsk_level  text not null check (hsk_level in ('0', '1', '2', '3', '4', '5', '6', '7-9')),
  persona    text not null check (persona in ('pupil', 'student', 'teacher', 'worker', 'other')),
  week_start date not null,
  week_xp    integer not null default 0 check (week_xp >= 0),
  total_xp   integer not null default 0 check (total_xp >= 0),
  sections   integer not null default 0 check (sections >= 0),
  updated_at timestamptz not null default now()
);
create index league_entries_week_idx on app.league_entries (week_start, week_xp desc, sections desc);
create index league_entries_total_idx on app.league_entries (total_xp desc, sections desc);
