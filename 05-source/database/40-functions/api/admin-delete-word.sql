-- @file 05-source/database/40-functions/api/admin-delete-word.sql
-- @purpose Ghi cho hành động `admin-delete-word`: platform_admin xoá một từ đã thêm + nhật ký (không có → 42501, không lộ gì)
-- @sql-object api.admin_delete_word
-- @standards SQL-05, SQL-07, SEC-04
-- @change openspec/changes/zh-learning-plus
create or replace function api.admin_delete_word(p_zh text) returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  perform app.assert_platform_admin();
  delete from app.zh_words where zh = p_zh;
  if not found then raise exception 'forbidden' using errcode = '42501'; end if;
  insert into app.admin_audit (actor, action, target) values (app.current_user_id(), 'word.delete', p_zh);
end $$;
