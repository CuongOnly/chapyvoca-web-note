-- @file 05-source/database/40-functions/api/learner-keep-level.sql
-- @purpose Ghi cho hành động `keep-level`: học viên đang có khoảng gói còn hạn (chưa thu hồi) và đã học xong 100% một cấp HSK 3+ → giữ cấp đó, gắn với khoảng gói đó. Máy chủ tự đếm app.learner_progress theo dải id (p_ranges do máy chủ đọc từ manifest, không từ trình duyệt; mỗi dải kiểm chặt: số, count ≥ 1, min ≤ max, count ≤ độ rộng). Chưa đủ / không có gói → false; đã giữ (khoảng còn hiệu lực) → true
-- @sql-object api.learner_keep_level
-- @standards SQL-05 (idempotent), SQL-07, SEC-04 (máy chủ kiểm, RLS chính chủ, thu hồi theo khoảng gói), ADR-0019
-- @change openspec/changes/add-kept-levels
create or replace function api.learner_keep_level(p_level text, p_ranges jsonb) returns boolean
language plpgsql security definer set search_path = pg_catalog, app as $$
declare
  r jsonb; v_period bigint; v_need bigint := 0; v_have bigint := 0; v_min integer; v_max integer; v_count integer;
begin
  perform app.assert_learner();
  if p_level is null or p_level not in ('3', '4', '5', '6', '7-9') then raise exception 'bad level' using errcode = '22023'; end if;
  if jsonb_typeof(p_ranges) is distinct from 'array' or jsonb_array_length(p_ranges) not between 1 and 64 then raise exception 'bad ranges' using errcode = '22023'; end if;
  if exists (select 1 from app.learner_kept_levels as k join app.access_periods as a on a.id = k.period_id
             where k.user_id = app.current_user_id() and k.hsk_level = p_level and a.revoked_at is null) then return true; end if;
  select a.id into v_period from app.access_periods as a where a.user_id = app.current_user_id() and a.revoked_at is null
    and a.starts_at <= now() and now() < a.ends_at order by a.ends_at desc limit 1;
  if v_period is null then return false; end if; -- chỉ khi gói còn hạn
  for r in select * from jsonb_array_elements(p_ranges) loop
    if coalesce(r->>'kind', '') not in ('vocab', 'sentence', 'grammar') or jsonb_typeof(r->'min') is distinct from 'number'
       or jsonb_typeof(r->'max') is distinct from 'number' or jsonb_typeof(r->'count') is distinct from 'number' then raise exception 'bad range' using errcode = '22023'; end if;
    v_min := (r->>'min')::integer; v_max := (r->>'max')::integer; v_count := (r->>'count')::integer;
    if v_count < 1 or v_min > v_max or v_count > v_max - v_min + 1 then raise exception 'bad range' using errcode = '22023'; end if;
    v_need := v_need + v_count;
    v_have := v_have + (select count(*) from app.learner_progress as p where p.user_id = app.current_user_id()
                        and p.kind = r->>'kind' and p.correct > 0 and p.item_id between v_min and v_max);
  end loop;
  if v_have < v_need then return false; end if; -- "đã học" = đúng ≥ 1 lần (như trình duyệt)
  insert into app.learner_kept_levels as k (user_id, hsk_level, period_id) values (app.current_user_id(), p_level, v_period)
  on conflict (user_id, hsk_level) do update set period_id = excluded.period_id, kept_at = now(); -- dòng cũ gắn khoảng đã thu hồi → gắn lại khoảng hiện tại
  return true;
end $$;
