# 80-standards — Quy chuẩn bắt buộc cho mọi AI và người viết code

Mỗi luật có **mã** (ví dụ `SEC-03`). Khi thiết kế, code và duyệt, agent ghi mã luật thay vì giải thích dài (tiết kiệm token, dễ kiểm tra).
Cột "Máy kiểm" cho biết luật được công cụ chặn tự động hay cần người/AI duyệt.

| File | Mã | Phạm vi |
|---|---|---|
| [10-CLEAN-CODE.md](10-CLEAN-CODE.md) | `CC-xx` | Đặt tên, kích thước, hàm thuần, lỗi, phụ thuộc |
| [20-TYPESCRIPT.md](20-TYPESCRIPT.md) | `TS-xx` | Kiểu chặt, Zod ở biên, Result, không `any` |
| [30-SQL-PROCEDURES.md](30-SQL-PROCEDURES.md) | `SQL-xx` | Tầng dữ liệu bằng function/procedure/view |
| [40-SECURE-CODING.md](40-SECURE-CODING.md) | `SEC-xx` | Không lộ dữ liệu người dùng, bí mật, chứng chỉ ra frontend; bảo mật server |
| [50-ALGORITHMS.md](50-ALGORITHMS.md) | `ALG-xx` | Thuật toán được duyệt cho từng bài toán, độ phức tạp, điểm an toàn |
| [60-REVIEW-CHECKLIST.md](60-REVIEW-CHECKLIST.md) | — | Checklist `cp-review` theo mã luật |
| [70-UX-MOBILE.md](70-UX-MOBILE.md) | `UX-xx`, `MOB-xx` | Tối đa 1 thao tác/lượt, bút trình chiếu, giao diện mọi điện thoại |

Thứ tự ưu tiên khi luật mâu thuẫn: **SEC > SQL > ALG > UX/MOB > TS > CC**. Gặp mâu thuẫn → dừng và hỏi (luật chung).
