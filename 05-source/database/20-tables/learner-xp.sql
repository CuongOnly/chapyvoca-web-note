-- @file 05-source/database/20-tables/learner-xp.sql
-- @purpose XP của học viên gửi từ trình duyệt (mỗi hoạt động một dòng, khoá client_id → gửi lại không cộng hai lần) + thưởng hoàn thành phần; nguồn của bảng thi đua — chỉ số dương (rule 6)
-- @sql-object app.learner_xp
-- @standards SQL-03 (CHECK mọi cột), SQL-05 (idempotent theo khoá), rule 6, ADR-0017
-- @change openspec/changes/add-learner-league
create table app.learner_xp (
  user_id   text not null check (length(user_id) between 1 and 64),
  client_id text not null check (client_id ~ '^[A-Za-z0-9_-]{1,64}$'),
  kind      text not null check (kind in ('review', 'game', 'schedule', 'reading', 'speaking', 'section')),
  xp        integer not null check (xp between 0 and 1000),
  day       date not null,
  at        timestamptz not null default now(),
  primary key (user_id, client_id)
);
create index learner_xp_day_idx on app.learner_xp (day);
