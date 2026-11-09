-- @file 05-source/database/40-functions/api/learner-complete-section.sql
-- @purpose Ghi cho hành động `complete-section`: học viên hoàn thành một phần (cấp × nhóm chủ đề) → ghi một lần + thưởng 20 XP một lần + cập nhật bảng thi đua; gọi lại trả false, không cộng thêm
-- @sql-object api.learner_complete_section
-- @standards SQL-05 (idempotent), SQL-07, SEC-04, rule 6
-- @change openspec/changes/add-learner-league
create or replace function api.learner_complete_section(p_level text, p_topic text) returns boolean
language plpgsql security definer set search_path = pg_catalog, app as $$
declare v_rows integer;
begin
  perform app.assert_learner();
  insert into app.learner_sections (user_id, hsk_level, topic) values (app.current_user_id(), p_level, p_topic)
  on conflict (user_id, hsk_level, topic) do nothing;
  get diagnostics v_rows = row_count;
  if v_rows = 0 then return false; end if;
  insert into app.learner_xp (user_id, client_id, kind, xp, day)
  values (app.current_user_id(), 'sec-' || replace(p_level, '-', '_') || '-' || p_topic, 'section', 20, (now() at time zone 'Asia/Ho_Chi_Minh')::date)
  on conflict (user_id, client_id) do nothing;
  perform app.league_refresh();
  return true;
end $$;
