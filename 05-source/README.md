# 05-source — Mã nguồn (cha → con → cháu → chắt)

```
05-source/                     cha: toàn bộ mã
  shared/                      con: dùng chung FE + BE  (contracts, schemas, domain, testing)
  frontend/                    con: app-classroom, games, engine-kit, ui, content, storage, api-client
  backend/                     con: server (core + modules), jobs, ingest
  database/                    con: 00-roles … 90-tests (đánh số = thứ tự chạy)
    <package>/src/<module>/    cháu: một mảng chức năng (vd. engine-kit/src/audio/)
      <file>.ts                chắt: MỘT nhiệm vụ (vd. audio-manager.ts)
```
Trong mã nguồn **không đánh số** tên package/file (đường dẫn nằm trong import; đổi số = sửa hàng trăm chỗ). Riêng `database/` đánh số vì thứ tự chạy là thông tin.
Luật đơn nhiệm, đặt tên đối xứng và chống "sửa chỗ này hỏng chỗ khác": `01-design/10-architecture/STRUCTURE.md`.
