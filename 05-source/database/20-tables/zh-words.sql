-- @file 05-source/database/20-tables/zh-words.sql
-- @purpose Bảng app.zh_words: từ tiếng Trung do platform_admin thêm/sửa (bổ sung từ điển tra từ trong câu của Góc học tập): chữ Hán (khoá), pinyin, nghĩa, loại từ, Hán Việt
-- @sql-object app.zh_words
-- @standards SQL-03, SQL-06, ADR-0015
-- @change openspec/changes/zh-learning-plus
create table app.zh_words (
  zh         text primary key check (zh ~ '^[㐀-䶿一-鿿豈-﫿]{1,12}$'), -- chỉ chữ Hán (CJK + mở rộng A + tương thích), 1–12 chữ
  pinyin     text not null check (length(pinyin) between 1 and 120),
  meaning    text not null check (length(meaning) between 1 and 600),
  word_type  text not null default '' check (length(word_type) <= 60),
  han_viet   text not null default '' check (length(han_viet) <= 120),
  updated_by text not null check (length(updated_by) between 1 and 64),
  updated_at timestamptz not null default now()
);
