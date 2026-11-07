-- @file 05-source/database/50-views/report/zh-words.sql
-- @purpose View đọc công khai: từ tiếng Trung do admin thêm (client gộp vào từ điển tra từ, lưu bản sao offline)
-- @sql-object report.zh_words
-- @standards SQL-09, ADR-0015
-- @change openspec/changes/zh-learning-plus
create or replace view report.zh_words as
select w.zh, w.pinyin, w.meaning, w.word_type, w.han_viet, w.updated_at from app.zh_words as w;
