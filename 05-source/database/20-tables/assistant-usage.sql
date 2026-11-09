-- @file 05-source/database/20-tables/assistant-usage.sql
-- @purpose Lượt trả lời AI đã GIỮ CHỖ của mỗi học viên mỗi ngày (giờ Việt Nam): giữ chỗ nguyên tử TRƯỚC khi gọi Gemini (không vượt hạn mức khi gửi song song), trả lại khi AI lỗi
-- @sql-object app.assistant_usage
-- @standards SQL-03, ALG (giữ chỗ nguyên tử), ADR-0018
-- @change openspec/changes/add-chapy-assistant
create table app.assistant_usage (
  user_id text not null check (length(user_id) between 1 and 64),
  day     date not null,
  used    integer not null default 0 check (used >= 0),
  primary key (user_id, day)
);
