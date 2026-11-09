-- @file 05-source/database/40-functions/api/learner-add-xp.sql
-- @purpose Ghi cho hành động `sync-learner-xp`: nhận lô hoạt động [{id, day, kind, xp}] của CHÍNH học viên; bỏ dòng sai/ngày quá xa (ngày theo giờ Việt Nam: tối đa +1 ngày, lùi 30 ngày); trần 3000 XP mỗi ngày (phần vượt bị cắt); gửi lại cùng id không cộng hai lần — trả số XP thực nhận
-- @sql-object api.learner_add_xp
-- @standards SQL-05 (idempotent), SQL-07, SEC-04, rule 6 (chỉ cộng), ALG (trần chống gian lận)
-- @change openspec/changes/add-learner-league
create or replace function api.learner_add_xp(p_events jsonb) returns integer
language plpgsql security definer set search_path = pg_catalog, app as $$
declare
  e jsonb; v_today date := (now() at time zone 'Asia/Ho_Chi_Minh')::date; v_day date; v_xp integer; v_room integer; v_added integer := 0; v_rows integer;
begin
  perform app.assert_learner();
  if jsonb_typeof(p_events) <> 'array' or jsonb_array_length(p_events) > 200 then raise exception 'bad batch' using errcode = '22023'; end if;
  for e in select * from jsonb_array_elements(p_events) loop
    begin
      v_day := (e->>'day')::date;
      v_xp := least(greatest((e->>'xp')::integer, 0), 1000);
    exception when others then continue;
    end;
    continue when v_day is null or v_day > v_today + 1 or v_day < v_today - 30;
    select 3000 - coalesce(sum(x.xp), 0) into v_room from app.learner_xp as x where x.user_id = app.current_user_id() and x.day = v_day;
    v_xp := least(v_xp, greatest(v_room, 0));
    insert into app.learner_xp (user_id, client_id, kind, xp, day)
    values (app.current_user_id(), e->>'id', e->>'kind', v_xp, v_day)
    on conflict (user_id, client_id) do nothing;
    get diagnostics v_rows = row_count;
    v_added := v_added + v_rows * v_xp;
  end loop;
  return v_added;
end $$;
