-- @file 05-source/database/20-tables/session-log.sql
-- @purpose Nhật ký phiên đăng nhập (mọi vai trò): phiên Better Auth (id — KHÔNG phải token), người dùng, vai trò, cách đăng nhập, bắt đầu, lần hoạt động cuối, kết thúc + lý do; KHÔNG lưu IP/thiết bị/email — để quản trị xem lịch sử, thời lượng, số người trực tuyến
-- @sql-object app.session_log
-- @standards SQL-03, SEC-01 (không S1/IP), SEC-04, ADR-0017
-- @change openspec/changes/add-admin-activity
create table app.session_log (
  id           bigint generated always as identity primary key,
  session_id   text not null unique check (length(session_id) between 1 and 64),
  user_id      text not null check (length(user_id) between 1 and 64),
  role         text not null check (role in ('learner', 'teacher', 'school_admin', 'platform_admin')),
  method       text not null check (method in ('google', 'password', 'other')),
  started_at   timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  ended_at     timestamptz,
  end_reason   text check (end_reason in ('signout', 'expired'))
);
create index session_log_started_idx on app.session_log (started_at desc);
create index session_log_open_idx on app.session_log (last_seen_at) where ended_at is null;
create index session_log_user_idx on app.session_log (user_id, started_at desc);
