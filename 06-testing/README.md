# 06-testing — Kiểm thử

| Con | Nội dung |
|---|---|
| `10-strategy/TESTING.md` | Kim tự tháp test, test nằm ở đâu, lệnh chạy, chạy theo phần bị ảnh hưởng |
| `20-e2e/` | Playwright: luồng tiết học, đăng nhập, đồng bộ |
| `30-performance/` | perf smoke (CPU 4–6×), leak (mount/destroy ×20), ngân sách |
| `40-fixtures/` | `synthetic/` (dữ liệu giả) · `hostile/` (file độc hại cho importer) |
Test đơn vị nằm cạnh code (`05-source/**/test/`). Ở đây chỉ có test xuyên nhiều phần và dữ liệu dùng chung.
