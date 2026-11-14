-- @file 05-source/database/70-migrations/V0004__support-rating.sql
-- @purpose Đánh giá câu trả lời hỗ trợ: cột rating (1 hữu ích / -1 chưa đúng / null chưa đánh giá) + lúc đánh giá trên tin nhắn của Chapy/người hỗ trợ
-- @sql-object app.support_messages.rating, rated_at
-- @standards SQL-03, ADR-0018
-- @change openspec/changes/add-support-rating
alter table app.support_messages add column rating smallint check (rating in (-1, 1));
alter table app.support_messages add column rated_at timestamptz;
alter table app.support_messages add constraint support_messages_rating_role check (rating is null or role in ('assistant', 'admin'));
create index support_messages_rated_idx on app.support_messages (rated_at) where rating is not null;
