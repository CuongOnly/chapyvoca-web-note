-- @file 05-source/database/40-functions/api/admin-set-help-article.sql
-- @purpose Ghi cho hành động `admin-set-help-article`: quản trị thêm (p_id null) hoặc sửa bài hướng dẫn + nhật ký — trả id
-- @sql-object api.admin_set_help_article
-- @standards SQL-05, SQL-07, SEC-04
-- @change openspec/changes/add-chapy-assistant
create or replace function api.admin_set_help_article(p_id uuid, p_title text, p_body text, p_published boolean) returns uuid
language plpgsql security definer set search_path = pg_catalog, app as $$
declare v_id uuid;
begin
  perform app.assert_platform_admin();
  if p_id is null then
    insert into app.help_articles (title, body, published, updated_by) values (btrim(p_title), btrim(p_body), p_published, app.current_user_id()) returning id into v_id;
  else
    update app.help_articles set title = btrim(p_title), body = btrim(p_body), published = p_published, updated_by = app.current_user_id(), updated_at = now() where id = p_id returning id into v_id;
    if v_id is null then raise exception 'not found' using errcode = '42501'; end if;
  end if;
  insert into app.admin_audit (actor, action, target) values (app.current_user_id(), 'help.set', v_id::text);
  return v_id;
end $$;
