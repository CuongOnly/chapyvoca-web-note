-- @file 05-source/database/70-migrations/V0002__client-keys.sql
-- @purpose Khoá client (id cục bộ) cho lớp và tiết học: tạo lớp / mở tiết khi đồng bộ lại sau mất mạng trả về bản đã có thay vì tạo bản trùng (review sync-v1)
-- @sql-object app.classes.client_key, app.class_sessions.client_key, drop api.create_class(text,text), drop api.start_session(uuid,text)
-- @standards SQL-05 (ghi idempotent), ALG-11
-- @change openspec/changes/sync-v1
alter table app.classes add column client_key text check (client_key ~ '^[A-Za-z0-9_-]{1,64}$');
create unique index classes_client_key_idx on app.classes (school_id, client_key) where client_key is not null;
alter table app.class_sessions add column client_key text check (client_key ~ '^[A-Za-z0-9_-]{1,64}$');
create unique index class_sessions_client_key_idx on app.class_sessions (school_id, client_key) where client_key is not null;
-- Chữ ký mới có thêm p_client_key (tạo lại ở 40-functions): bỏ bản cũ để không có hai hàm trùng tên.
drop function if exists api.create_class(text, text);
drop function if exists api.start_session(uuid, text);
