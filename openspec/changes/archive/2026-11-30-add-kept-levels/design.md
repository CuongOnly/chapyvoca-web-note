# Design: add-kept-levels

- Cấp đã giữ nằm trong `app.learner_kept_levels`, mỗi dòng gắn `period_id` = khoảng gói đang chạy lúc giữ. `report.my_entitlement.kept_levels` chỉ tính dòng có khoảng **chưa thu hồi** → hoàn tiền / cấp nhầm (`api.revoke_access`) lấy lại cấp giữ.
- Đi chung `report.my_entitlement` (cột cuối) để mỗi `db.ts` vẫn chỉ MỘT lệnh `report.*`; get-zh-pack mở đủ gói khi `packLevelOf(file)` ∈ kept; get-my-access trả `keptLevels`.
- Máy chủ đọc dải id của cấp từ `manifest.json` của chính máy chủ (`core/zh/level-ranges.ts`, đệm theo mtime); trình duyệt chỉ gửi `{level}`.
- `api.learner_keep_level` kiểm chặt từng dải (số, count ≥ 1, min ≤ max, count ≤ độ rộng), đếm `app.learner_progress` (correct > 0).
- Trình duyệt: `useKeepFinishedLevels` (trong LevelChips) — có gói + cấp đạt 100% → đẩy tiến độ → POST; chưa đủ → đẩy lượt mới, hỏi lại một lần; cách ≥ 2 phút, tối đa 5 lần/cấp/phiên, làm lần lượt.

## Rủi ro chấp nhận (security review 2026-11-27)
- `p_ranges` vẫn do bên gọi đưa vào: khai thác cần chiếm vai trò `classplay_app` + có khoảng gói còn hạn chưa thu hồi; đã giới hạn bằng kiểm tra dải. Lâu dài: dải id của cấp do máy chủ giữ trong DB.
- Tiến độ do máy học viên đồng bộ (có thể giả): chỉ giữ được khi đang có gói trả phí (đã xem được đủ nội dung).
- Nhật ký: dựa vào `period_id` + `kept_at`, không thêm dòng audit.
