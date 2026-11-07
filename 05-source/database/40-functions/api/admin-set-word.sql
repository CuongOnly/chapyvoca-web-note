-- @file 05-source/database/40-functions/api/admin-set-word.sql
-- @purpose Ghi cho hành động `admin-set-word`: platform_admin thêm hoặc sửa một từ tiếng Trung (tham số đã kiểm ở server) + nhật ký
-- @sql-object api.admin_set_word
-- @standards SQL-05, SQL-07, SEC-04
-- @change openspec/changes/zh-learning-plus
create or replace function api.admin_set_word(p_zh text, p_pinyin text, p_meaning text, p_word_type text, p_han_viet text) returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  perform app.assert_platform_admin();
  insert into app.zh_words (zh, pinyin, meaning, word_type, han_viet, updated_by)
  values (btrim(p_zh), btrim(p_pinyin), btrim(p_meaning), btrim(p_word_type), btrim(p_han_viet), app.current_user_id())
  on conflict (zh) do update set pinyin = excluded.pinyin, meaning = excluded.meaning, word_type = excluded.word_type,
    han_viet = excluded.han_viet, updated_by = excluded.updated_by, updated_at = now();
  insert into app.admin_audit (actor, action, target) values (app.current_user_id(), 'word.set', btrim(p_zh));
end $$;
