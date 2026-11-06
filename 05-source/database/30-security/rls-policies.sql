-- @file 05-source/database/30-security/rls-policies.sql
-- @purpose Bật + ÉP RLS và chính sách một-trường-mỗi-yêu-cầu trên mọi bảng tenant
-- @sql-object policies
-- @standards SEC-04, SQL-05
-- @change openspec/changes/db-data-layer
do $$ declare t text; begin
  foreach t in array array['classes','class_teachers','teams','students','class_sessions','events'] loop
    execute format('alter table app.%I enable row level security', t);
    execute format('alter table app.%I force row level security', t);
    execute format('create policy tenant on app.%I using (school_id = app.current_school())
                    with check (school_id = app.current_school())', t);
  end loop;
end $$;
alter table app.schools enable row level security;
alter table app.schools force row level security;
create policy tenant on app.schools using (id = app.current_school()) with check (id = app.current_school());
