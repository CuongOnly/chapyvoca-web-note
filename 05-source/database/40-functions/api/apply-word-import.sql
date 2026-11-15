-- @file 05-source/database/40-functions/api/apply-word-import.sql
-- @purpose Ghi cho hành động `import-words-apply`: platform_admin áp các dòng Excel đã kiểm [{zh, pinyin, meaning, wordType, hanViet}] vào app.zh_words trong MỘT giao dịch (thêm hoặc sửa, chỉ dòng thật sự đổi), ≤ 5000 dòng; trả số dòng ghi + một dòng nhật ký
-- @sql-object api.apply_word_import
-- @standards SQL-05, SQL-07, SEC-04, ADR-0013 §4
-- @change openspec/changes/add-dictionary-excel
create or replace function api.apply_word_import(p_rows jsonb) returns integer
language plpgsql security definer set search_path = pg_catalog, app as $$
declare v_n integer;
begin
  perform app.assert_platform_admin();
  if jsonb_typeof(p_rows) is distinct from 'array' or jsonb_array_length(p_rows) > 5000 then
    raise exception 'import must be an array of at most 5000 rows' using errcode = '22023';
  end if;
  insert into app.zh_words as w (zh, pinyin, meaning, word_type, han_viet, updated_by)
  select btrim(r.zh), btrim(r.pinyin), btrim(r.meaning), btrim(coalesce(r."wordType", '')), btrim(coalesce(r."hanViet", '')), app.current_user_id()
  from jsonb_to_recordset(p_rows) as r (zh text, pinyin text, meaning text, "wordType" text, "hanViet" text)
  on conflict (zh) do update set pinyin = excluded.pinyin, meaning = excluded.meaning, word_type = excluded.word_type,
    han_viet = excluded.han_viet, updated_by = excluded.updated_by, updated_at = now()
  where (w.pinyin, w.meaning, w.word_type, w.han_viet) is distinct from (excluded.pinyin, excluded.meaning, excluded.word_type, excluded.han_viet);
  get diagnostics v_n = row_count;
  insert into app.admin_audit (actor, action, target, detail)
  values (app.current_user_id(), 'word.import', 'dictionary', jsonb_build_object('rows', v_n));
  return v_n;
end $$;
