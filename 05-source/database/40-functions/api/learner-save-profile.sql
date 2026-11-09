-- @file 05-source/database/40-functions/api/learner-save-profile.sql
-- @purpose Ghi cho hành động `save-learner-profile`: học viên tạo hoặc sửa hồ sơ của CHÍNH MÌNH (tham số đã kiểm ở server, CHECK của bảng kiểm lại) + cập nhật dòng bảng thi đua
-- @sql-object api.learner_save_profile
-- @standards SQL-05 (idempotent: upsert), SQL-07, SEC-04
-- @change openspec/changes/add-google-sign-in
create or replace function api.learner_save_profile(p_name text, p_level text, p_persona text, p_goal text, p_minutes integer, p_hide boolean) returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  perform app.assert_learner();
  insert into app.learner_profiles (user_id, display_name, hsk_level, persona, goal, daily_minutes, hide_name)
  values (app.current_user_id(), btrim(p_name), p_level, p_persona, p_goal, p_minutes, coalesce(p_hide, false))
  on conflict (user_id) do update set display_name = excluded.display_name, hsk_level = excluded.hsk_level, persona = excluded.persona,
    goal = excluded.goal, daily_minutes = excluded.daily_minutes, hide_name = excluded.hide_name, updated_at = now();
  perform app.league_refresh(); -- tên/ẩn tên/cấp đổi → bảng thi đua đổi ngay
end $$;
