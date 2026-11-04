-- Cluster roles. Run once per environment by the DBA (not by the app). No passwords here:
-- set them out of band, e.g. ALTER ROLE classplay_app PASSWORD '...' from a secrets manager.
create role classplay_owner nologin;                         -- owns every object; NO bypassrls
create role classplay_migrator login in role classplay_owner; -- runs migrations (SET ROLE classplay_owner)
create role classplay_app login;                             -- the Fastify server: EXECUTE api.*, SELECT report.* only
create role classplay_maint login;                           -- scheduled jobs: CALL maint.* only
-- Let the owner create schemas in this database (run while connected to the ClassPlay database).
do $$ begin execute format('grant create on database %I to classplay_owner', current_database()); end $$;
