-- @file 05-source/database/40-functions/app/new-order-code.sql
-- @purpose Mã đơn chuyển khoản ngẫu nhiên "CV" + 8 ký tự Crockford base32 (không I/L/O/U, dễ đọc khi gõ tay) từ 40 bit ngẫu nhiên đầu của gen_random_uuid() — không chứa thông tin cá nhân; trùng (rất hiếm) → bảng UNIQUE chặn, người gọi thử lại
-- @sql-object app.new_order_code
-- @standards ADR-0019 §2, ALG (ngẫu nhiên không lệch: 5 bit/ký tự, 32 ký tự)
-- @change openspec/changes/add-paywall
create or replace function app.new_order_code() returns text language plpgsql volatile set search_path = pg_catalog, app as $$
declare
  v_bytes bytea := uuid_send(gen_random_uuid());
  v_alphabet constant text := '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  v_bits bigint := 0;
  v_code text := 'CV';
begin
  for i in 0..4 loop v_bits := (v_bits << 8) | get_byte(v_bytes, i); end loop;
  for i in reverse 7..0 loop v_code := v_code || substr(v_alphabet, ((v_bits >> (i * 5)) & 31)::integer + 1, 1); end loop;
  return v_code;
end $$;
