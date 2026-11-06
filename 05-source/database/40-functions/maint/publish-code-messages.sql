-- @file 05-source/database/40-functions/maint/publish-code-messages.sql
-- @purpose Bảo trì lúc deploy: đăng mọi khoá code từ i18n-catalog.json (thêm mới, cập nhật tiếng Việt/tham số; tiếng Anh trong CSDL không bị ghi đè nếu đã có); khoá code biến mất → obsolete, không xoá
-- @sql-object maint.publish_code_messages
-- @standards SQL-05, SQL-07, ADR-0013 §2
-- @change openspec/changes/add-translation-manager
create or replace function maint.publish_code_messages(p_rows jsonb) returns integer
language plpgsql security definer set search_path = pg_catalog, app as $$
declare v_n integer;
begin
  if jsonb_typeof(p_rows) is distinct from 'array' or jsonb_array_length(p_rows) > 20000 then
    raise exception 'catalog must be an array of at most 20000 rows' using errcode = '22023';
  end if;
  perform set_config('app.deploy', 'on', true);
  insert into app.i18n_messages (key, source, vi, en, params, status, updated_by)
  select r.key, 'code', r.vi, coalesce(r.en, ''), coalesce(r.params, '{}'), 'active', 'deploy'
  from jsonb_to_recordset(p_rows) as r (key text, vi text, en text, params text[])
  on conflict (key) do update set vi = excluded.vi, params = excluded.params, status = 'active',
    en = case when app.i18n_messages.en = '' then excluded.en else app.i18n_messages.en end,
    updated_at = case when app.i18n_messages.vi is distinct from excluded.vi then now() else app.i18n_messages.updated_at end;
  get diagnostics v_n = row_count;
  update app.i18n_messages set status = 'obsolete'
  where source = 'code' and status = 'active' and key not in (select r.key from jsonb_to_recordset(p_rows) as r (key text));
  perform set_config('app.deploy', 'off', true);
  return v_n;
end $$;
