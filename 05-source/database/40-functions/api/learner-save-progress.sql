-- @file 05-source/database/40-functions/api/learner-save-progress.sql
-- @purpose Ghi cho hành động `sync-learner-progress`: lô ≤ 500 mục tiến độ của CHÍNH học viên; dòng sai bị bỏ; GỘP nhiều máy: số lần ôn + số lần đúng lấy LỚN NHẤT (đã học ở đâu cũng không mất), trạng thái / khoảng / hạn ôn / sao theo lần trả lời MỚI NHẤT (last_at); trả số dòng đã ghi
-- @sql-object api.learner_save_progress
-- @standards SQL-05 (idempotent: gửi lại không đổi gì), SQL-07, SEC-04, rule 6
-- @change openspec/changes/add-progress-sync
create or replace function api.learner_save_progress(p_rows jsonb) returns integer
language plpgsql security definer set search_path = pg_catalog, app as $$
declare
  r jsonb; v_rows integer := 0; n integer;
begin
  perform app.assert_learner();
  if jsonb_typeof(p_rows) <> 'array' or jsonb_array_length(p_rows) > 500 then raise exception 'bad batch' using errcode = '22023'; end if;
  for r in select * from jsonb_array_elements(p_rows) loop
    begin
      insert into app.learner_progress as p (user_id, kind, item_id, status, reviews, correct, interval_days, last_at, due_at, flagged)
      values (app.current_user_id(), r->>'kind', (r->>'id')::integer, r->>'status', (r->>'reviews')::integer, (r->>'correct')::integer,
              (r->>'intervalDays')::integer, (r->>'lastAt')::bigint, (r->>'dueAt')::bigint, coalesce((r->>'flagged')::boolean, false))
      on conflict (user_id, kind, item_id) do update set
        reviews = greatest(p.reviews, excluded.reviews), correct = greatest(p.correct, excluded.correct),
        status = case when coalesce(excluded.last_at, 0) >= coalesce(p.last_at, 0) then excluded.status else p.status end,
        interval_days = case when coalesce(excluded.last_at, 0) >= coalesce(p.last_at, 0) then excluded.interval_days else p.interval_days end,
        due_at = case when coalesce(excluded.last_at, 0) >= coalesce(p.last_at, 0) then excluded.due_at else p.due_at end,
        flagged = case when coalesce(excluded.last_at, 0) >= coalesce(p.last_at, 0) then excluded.flagged else p.flagged end,
        last_at = greatest(p.last_at, excluded.last_at), updated_at = now();
      get diagnostics n = row_count;
      v_rows := v_rows + n;
    exception when check_violation or invalid_text_representation or numeric_value_out_of_range or not_null_violation then
      continue; -- dòng sai: bỏ, không làm hỏng cả lô
    end;
  end loop;
  return v_rows;
end $$;
