-- @file 05-source/database/40-functions/api/admin-apply-pack-edits.sql
-- @purpose Áp hàng loạt các dòng từ nhập Excel vào app.zh_pack_edits trong một giao dịch (≤ 6000 dòng), ghi đúng một dòng nhật ký quản trị
-- @sql-object api.admin_apply_pack_edits
-- @standards SQL-05, SQL-07, SEC-04, SEC-24
-- @change openspec/changes/add-admin-hsk-cms
create or replace function api.admin_apply_pack_edits(p_pack_key text, p_rows jsonb) returns integer
language plpgsql security definer set search_path = pg_catalog, app as $$
declare
  v_count integer;
begin
  perform app.assert_platform_admin();
  if p_rows is null or jsonb_typeof(p_rows) <> 'array' then
    raise exception 'rows must be an array' using errcode = '22023';
  end if;
  if jsonb_array_length(p_rows) > 6000 then
    raise exception 'too many rows' using errcode = '22023';
  end if;
  with src as (
    select
      (r ->> 'itemId')::integer as item_id,
      coalesce(r ->> 'op', 'upsert') as op,
      coalesce(r -> 'payload', '{}'::jsonb) as payload
    from jsonb_array_elements(p_rows) as r
  ), upserted as (
    insert into app.zh_pack_edits (pack_key, item_id, op, payload, updated_by)
    select p_pack_key, s.item_id, s.op, s.payload, app.current_user_id() from src as s
    on conflict (pack_key, item_id) do update
      set op = excluded.op, payload = excluded.payload, updated_by = excluded.updated_by, updated_at = now()
    returning 1
  )
  select count(*)::integer into v_count from upserted;
  insert into app.admin_audit (actor, action, target)
  values (app.current_user_id(), 'pack.import', p_pack_key || ':' || v_count::text);
  return v_count;
end $$;
