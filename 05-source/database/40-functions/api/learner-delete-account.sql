-- @file 05-source/database/40-functions/api/learner-delete-account.sql
-- @purpose Quyền xoá dữ liệu cá nhân tức thì (0 giây chờ — Luật BVDLCN 91/2025/QH15): xoá toàn bộ hồ sơ, tiến độ, XP, bảng thi đua, hội thoại hỗ trợ, nhật ký phiên, bằng chứng đồng ý và ẩn danh đánh giá/lượt tặng của học viên hiện tại; chỉ tác động đúng app.current_user_id()
-- @sql-object api.learner_delete_account
-- @standards SQL-05, SEC-04 (chỉ học viên chính chủ)
-- @change openspec/changes/add-learner-privacy-rights
create or replace function api.learner_delete_account() returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
declare
  v_uid text;
begin
  perform app.assert_learner();
  v_uid := app.current_user_id();
  delete from app.learner_kept_levels where user_id = v_uid;
  delete from app.learner_progress where user_id = v_uid;
  delete from app.learner_sections where user_id = v_uid;
  delete from app.learner_xp where user_id = v_uid;
  delete from app.league_entries where user_id = v_uid;
  delete from app.learner_profiles where user_id = v_uid;
  delete from app.support_threads where user_id = v_uid;
  delete from app.assistant_usage where user_id = v_uid;
  delete from app.session_log where user_id = v_uid;
  delete from app.free_accounts where user_id = v_uid;
  delete from app.user_consents where user_id = v_uid;
  update app.app_ratings set user_id = null where user_id = v_uid;
  update app.gifts set user_id = null where user_id = v_uid;
end $$;
