# database
Mỗi đối tượng SQL một file; số thư mục = thứ tự áp dụng. Bảng/chính sách: migration có phiên bản (`70-migrations`). Hàm (40) và view (50): `CREATE OR REPLACE`, áp lại khi file đổi. Test: `90-tests/{api,security,invariants}`. Bản SQL đã chạy thử: `openspec/changes/db-data-layer/draft/`.
