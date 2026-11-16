# add-practice-progression — luyện tập HSK đi từ dễ đến khó + sửa dữ liệu theo cấp + cấu hình admin (size M)

## Why
Chủ dự án (2026-11-15): "luyện tập… tùy cấp độ cần kiểm tra lại dữ liệu và gửi luyện tập các câu mặc định từ dễ đến khó theo cấp độ, từ câu ngắn đến câu dài… thêm cấu hình trong admin"; "kiểm tra các phần có vấn đề chưa hợp logic phần mềm cho học tập theo cấp độ".

## Kiểm dữ liệu (script, 2026-11-15)
| vấn đề | số liệu |
|---|---|
| Luyện dịch chọn 10 câu NGẪU NHIÊN, không tiến độ, có thể lặp câu giữa các phiên | mọi cấp |
| Câu > 40 chữ bị bỏ lặng lẽ ở Luyện dịch | HSK5: 80 câu, HSK6: 449 câu (30 %) |
| Cùng một câu ở nhiều cấp | 17 câu; trùng trong cấp: HSK1 4, ví dụ HSK1 15 |
| Câu ví dụ không chứa từ đang học (hit = -1) | 146 |
| Câu ví dụ thiếu pinyin/nghĩa | 15 |
| HSK 7–9 không có gói mẫu câu | — |
| Độ dài tăng theo cấp (trung vị 6 → 10 → 11 → 31 → 34 → 38 chữ) | hợp lý, nhưng HSK3 → HSK4 nhảy vọt 20 → 31 |

## Options
- A. Sắp xếp lại gói tĩnh lúc build — đổi content pipeline, mọi người dùng cùng thứ tự; không có tiến độ riêng. 
- **B. Thứ tự "độ khó" lúc build + con trỏ tiến độ ở máy học viên + cấu hình admin** — chọn ✓: build tính độ khó (số chữ Hán, rồi số chữ vượt cấp), loại câu thiếu dữ liệu/không chứa từ/trùng (giữ ở cấp thấp nhất); client lấy N câu kế tiếp chưa làm theo thứ tự, hết cấp → gợi ý lên cấp; admin (cài đặt site) chỉnh: số câu mỗi phiên, thứ tự (dễ→khó / ngẫu nhiên), giới hạn chữ mỗi câu theo cấp.
- C. Chỉ sắp xếp theo độ dài ở client — rẻ, nhưng không sửa dữ liệu sai. ✗

## Out of scope
Thêm/sửa câu HSK (add-content-editor), domain admin riêng (add-admin-domain).

## Note (perf review)
Shell JS 249.6/250 KB after the three practice settings in the shell settings registry; next shell addition must move code out first.
