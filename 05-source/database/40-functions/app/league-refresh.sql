-- @file 05-source/database/40-functions/app/league-refresh.sql
-- @purpose Tính lại dòng bảng thi đua của học viên ĐANG GỌI từ hồ sơ + XP + phần xong của riêng họ (đọc theo khoá, không quét người khác); không có hồ sơ → không lên bảng
-- @sql-object app.league_refresh
-- @standards ALG (cộng dồn theo người), SQL-05, SEC-04
-- @change openspec/changes/add-learner-league
create or replace function app.league_refresh() returns void language plpgsql security definer set search_path = pg_catalog, app as $$
declare v_week date := date_trunc('week', (now() at time zone 'Asia/Ho_Chi_Minh'))::date; v_user text := app.current_user_id();
begin
  insert into app.league_entries (user_id, name, hsk_level, persona, week_start, week_xp, total_xp, sections, updated_at)
  select p.user_id, case when p.hide_name then null else p.display_name end, p.hsk_level, p.persona, v_week,
         coalesce((select sum(x.xp) from app.learner_xp as x where x.user_id = v_user and x.day >= v_week), 0),
         coalesce((select sum(x.xp) from app.learner_xp as x where x.user_id = v_user), 0),
         (select count(*) from app.learner_sections as s where s.user_id = v_user), now()
  from app.learner_profiles as p where p.user_id = v_user
  on conflict (user_id) do update set name = excluded.name, hsk_level = excluded.hsk_level, persona = excluded.persona, week_start = excluded.week_start,
    week_xp = excluded.week_xp, total_xp = excluded.total_xp, sections = excluded.sections, updated_at = excluded.updated_at;
end $$;
