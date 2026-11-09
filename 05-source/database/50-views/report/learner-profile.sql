-- @file 05-source/database/50-views/report/learner-profile.sql
-- @purpose Hồ sơ của học viên đang đăng nhập (RLS chỉ trả dòng của chính chủ) cho hành động `get-learner-profile`
-- @sql-object report.learner_profile
-- @standards SEC-04, SQL-06 (view chỉ đọc)
-- @change openspec/changes/add-google-sign-in
create or replace view report.learner_profile as
select p.display_name, p.hsk_level, p.persona, p.goal, p.daily_minutes, p.hide_name from app.learner_profiles as p
where p.user_id = app.current_user_id(); -- RLS mở đọc cho bảng thi đua (add-learner-league) → lọc chính chủ ở đây
