-- @file 05-source/database/40-functions/api/admin-delete-help-article.sql
-- @purpose Ghi cho hành động `admin-delete-help-article`: quản trị xoá bài hướng dẫn + nhật ký
-- @sql-object api.admin_delete_help_article
-- @standards SQL-05, SEC-04
-- @change openspec/changes/add-chapy-assistant
create or replace function api.admin_delete_help_article(p_id uuid) returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  perform app.assert_platform_admin();
  delete from app.help_articles where id = p_id;
  if not found then raise exception 'not found' using errcode = '42501'; end if;
  insert into app.admin_audit (actor, action, target) values (app.current_user_id(), 'help.delete', p_id::text);
end $$;
