-- @file 05-source/database/40-functions/api/apply-message-import.sql
-- @purpose Ghi cho hành động `import-messages-apply`: áp các dòng Excel đã duyệt [{key, en}] trong MỘT giao dịch (chỉ khoá đã có); trả số dòng ghi + nhật ký
-- @sql-object api.apply_message_import
-- @standards SQL-05, SQL-07, SEC-04, ADR-0013 §4
-- @change openspec/changes/add-translation-manager
create or replace function api.apply_message_import(p_rows jsonb) returns integer
language plpgsql security definer set search_path = pg_catalog, app as $$
declare v_n integer;
begin
  perform app.assert_platform_admin();
  if jsonb_typeof(p_rows) is distinct from 'array' or jsonb_array_length(p_rows) > 5000 then
    raise exception 'import must be an array of at most 5000 rows' using errcode = '22023';
  end if;
  update app.i18n_messages as m set en = btrim(r.en), updated_by = app.current_user_id(), updated_at = now()
  from jsonb_to_recordset(p_rows) as r (key text, en text)
  where m.key = r.key and m.en is distinct from btrim(r.en) and length(r.en) <= 2000;
  get diagnostics v_n = row_count;
  insert into app.admin_audit (actor, action, target, detail)
  values (app.current_user_id(), 'message.import', 'catalog', jsonb_build_object('rows', v_n));
  return v_n;
end $$;
