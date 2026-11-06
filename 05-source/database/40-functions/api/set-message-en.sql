-- @file 05-source/database/40-functions/api/set-message-en.sql
-- @purpose Ghi cho hành động `set-message-en`: platform_admin đặt tiếng Anh của một khoá (tham số đã kiểm ở server) + nhật ký
-- @sql-object api.set_message_en
-- @standards SQL-05, SQL-07, SEC-04
-- @change openspec/changes/add-translation-manager
create or replace function api.set_message_en(p_key text, p_en text) returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  perform app.assert_platform_admin();
  update app.i18n_messages set en = btrim(p_en), updated_by = app.current_user_id(), updated_at = now() where key = p_key;
  if not found then raise exception 'forbidden' using errcode = '42501'; end if;
  insert into app.admin_audit (actor, action, target) values (app.current_user_id(), 'message.set', p_key);
end $$;
