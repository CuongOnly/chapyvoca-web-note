-- @file 05-source/database/90-tests/api/zh-pack-edits.test.sql
-- @purpose Kiểm thử bản ghi đè gói HSK/Ngữ pháp/Ly hợp/Lượng từ: chỉ platform_admin ghi/nhập/khôi phục (có nhật ký), công khai đọc qua report.zh_pack_edits, mã gói sai bị CHECK chặn, app không ghi bảng trực tiếp
-- @sql-object tests
-- @standards CC-13, TS-03 (synthetic data only), SEC-04
-- @change openspec/changes/add-admin-hsk-cms
reset role;
insert into auth."user" (id, name, email, role, "twoFactorEnabled") values ('adm-pk', 'Quản Trị', 'adm-pk@example.test', 'platform_admin', true);
set role classplay_app;
begin;
select api.begin_admin_request('adm-pk');
select api.admin_set_pack_edit('vocab:dong_tu_ly_hop:2', 12, 'upsert', '{"zh":"见面","pinyin":"jiànmiàn","meaning":"gặp mặt"}'::jsonb);
select api.admin_set_pack_edit('vocab:dong_tu_ly_hop:2', 12, 'upsert', '{"zh":"见面","pinyin":"jiànmiàn","meaning":"gặp gỡ"}'::jsonb);
select api.admin_set_pack_edit('grammar:1', 5, 'delete', '{}'::jsonb);
select pg_temp.check(api.admin_apply_pack_edits('vocab:tu_vung_mau:1', '[{"itemId":1000001,"op":"upsert","payload":{"zh":"你好","pinyin":"nǐhǎo","meaning":"xin chào"}},{"itemId":1000002,"op":"upsert","payload":{"zh":"谢谢","pinyin":"xièxie","meaning":"cảm ơn"}}]'::jsonb) = 2, 'bulk import applies 2 rows');
select pg_temp.expect_error($q$select api.admin_set_pack_edit('../evil', 1, 'upsert', '{}'::jsonb)$q$, '23514', 'bad pack_key refused');
select pg_temp.expect_error($q$select api.admin_set_pack_edit('grammar:1', 1, 'upsert', '[]'::jsonb)$q$, '23514', 'non-object payload refused');
select pg_temp.expect_error($q$select api.admin_apply_pack_edits('grammar:1', '{}'::jsonb)$q$, '22023', 'non-array bulk import refused');
commit;
begin;
select api.begin_admin_request('tea-none');
select pg_temp.expect_error($q$select api.admin_set_pack_edit('grammar:1', 2, 'upsert', '{}'::jsonb)$q$, '42501', 'non-admin cannot edit packs');
select pg_temp.expect_error($q$select api.admin_apply_pack_edits('grammar:1', '[]'::jsonb)$q$, '42501', 'non-admin cannot bulk import packs');
commit;
begin;
select api.begin_public_request();
select pg_temp.expect_error($q$insert into app.zh_pack_edits (pack_key, item_id, op, payload, updated_by) values ('grammar:1', 9, 'upsert', '{}', 'x')$q$, '42501', 'app role cannot write table directly');
select pg_temp.check((select payload ->> 'meaning' from report.zh_pack_edits where pack_key = 'vocab:dong_tu_ly_hop:2' and item_id = 12) = 'gặp gỡ', 'public reads latest upsert');
select pg_temp.check((select op from report.zh_pack_edits where pack_key = 'grammar:1' and item_id = 5) = 'delete', 'public reads soft delete');
commit;
begin;
select api.begin_admin_request('adm-pk');
select api.admin_reset_pack_edit('grammar:1', 5);
select pg_temp.expect_error($q$select api.admin_reset_pack_edit('grammar:1', 5)$q$, '42501', 'resetting unedited item refused');
commit;
reset role;
select pg_temp.check((select count(*) from app.zh_pack_edits where pack_key = 'grammar:1' and item_id = 5) = 0, 'reset removed soft delete');
select pg_temp.check((select count(*) from app.admin_audit where action like 'pack.%') = 5, 'every pack change is audited');
