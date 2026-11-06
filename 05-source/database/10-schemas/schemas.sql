-- @file 05-source/database/10-schemas/schemas.sql
-- @purpose Schema app, api, report, maint; thu hồi quyền PUBLIC
-- @sql-object schemas
-- @standards SQL-01, SEC-03
-- @change openspec/changes/db-data-layer
create schema app;
create schema api;
create schema report;
create schema maint;
revoke all on schema app, api, report, maint from public;
