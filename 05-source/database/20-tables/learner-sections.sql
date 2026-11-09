-- @file 05-source/database/20-tables/learner-sections.sql
-- @purpose Phần học đã hoàn thành của học viên (cấp HSK × nhóm chủ đề): một dòng mỗi phần, ghi một lần — đếm "phần đã xong" trên bảng thi đua
-- @sql-object app.learner_sections
-- @standards SQL-03, SQL-05, ADR-0017
-- @change openspec/changes/add-learner-league
create table app.learner_sections (
  user_id   text not null check (length(user_id) between 1 and 64),
  hsk_level text not null check (hsk_level in ('1', '2', '3', '4', '5', '6', '7-9')),
  topic     text not null check (topic in ('giao-tiep', 'doi-song', 'an-uong', 'di-lai', 'hoc-tap', 'kinh-doanh', 'khoa-hoc', 'van-hoa')),
  done_at   timestamptz not null default now(),
  primary key (user_id, hsk_level, topic)
);
