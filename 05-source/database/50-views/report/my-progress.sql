-- @file 05-source/database/50-views/report/my-progress.sql
-- @purpose Tiến độ học của học viên đang đăng nhập (kéo về máy mới / máy khác): loại, mã mục, trạng thái SRS, số lần ôn / đúng, mốc ms, sao, lúc ghi trên máy chủ (để kéo dần theo mốc)
-- @sql-object report.my_progress
-- @standards SEC-04 (chỉ chính chủ), SQL-06
-- @change openspec/changes/add-progress-sync
create or replace view report.my_progress as
select p.kind, p.item_id, p.status, p.reviews, p.correct, p.interval_days, p.last_at, p.due_at, p.flagged, p.updated_at
from app.learner_progress as p
where p.user_id = app.current_user_id();
