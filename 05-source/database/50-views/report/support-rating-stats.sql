-- @file 05-source/database/50-views/report/support-rating-stats.sql
-- @purpose Số liệu đánh giá hỗ trợ cho quản trị: số đánh giá + số "hữu ích" (7 ngày / tất cả), số câu Chapy trả lời 7 ngày, số cuộc cần xem lại (có "chưa đúng" chưa được người hỗ trợ trả lời)
-- @sql-object report.support_rating_stats
-- @standards SEC-04 (chỉ quản trị), SQL-06, ADR-0018
-- @change openspec/changes/add-support-rating
-- CỔNG QUYỀN: HAVING app.is_platform_admin() là chốt duy nhất — không bỏ khi sửa view (test: học viên không có dòng nào)
create or replace view report.support_rating_stats with (security_barrier) as
select count(*) filter (where m.rating is not null and m.rated_at >= now() - interval '7 days')::integer as rated_7d,
       count(*) filter (where m.rating = 1 and m.rated_at >= now() - interval '7 days')::integer as helpful_7d,
       count(*) filter (where m.rating is not null)::integer as rated_all,
       count(*) filter (where m.rating = 1)::integer as helpful_all,
       count(*) filter (where m.role = 'assistant' and m.created_at >= now() - interval '7 days')::integer as answers_7d,
       (select count(*) from report.support_threads as t where t.needs_review)::integer as needs_review
from app.support_messages as m
having app.is_platform_admin(); -- không phải quản trị → không có dòng nào
