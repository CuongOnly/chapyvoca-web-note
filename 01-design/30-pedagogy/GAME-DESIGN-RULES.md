# GAME DESIGN RULES — Luật sư phạm và thiết kế trò chơi

> Bản chỉnh sửa/nâng cấp so với đề xuất ban đầu. Đọc kèm DESIGN-SYSTEM.md.

## 1. Điều chỉnh sư phạm so với đề xuất cũ

| Đề xuất cũ | Vấn đề | Quy tắc mới |
|---|---|---|
| Hỗ trợ 0–3 tuổi (chạm, âm thanh) | Công cụ này là **công cụ giáo viên cho lớp học**; hướng dẫn của WHO (2019) khuyến nghị không cho trẻ dưới 1 tuổi tiếp xúc màn hình và hạn chế tối đa với 2–4 tuổi | **Không làm 0–3 ở v1.** Mầm non (3–5) làm sau, chỉ chế độ giáo viên dẫn dắt, phiên ngắn |
| Hội đồng thẩm định "bị trừ điểm liên đới" | Trừ điểm công khai gây xấu hổ, phạt cả nhóm vì lỗi một bạn | **Chỉ cộng điểm.** Contract từ chối `points < 0` |
| Khiên miễn bị gọi cho học sinh giỏi | Học sinh giỏi né câu hỏi, học sinh yếu bị gọi nhiều hơn — ngược mục tiêu | Đổi thành **Quyền chuyền** (xem §4), cấp theo tham gia/nỗ lực, không chỉ theo đúng/sai |
| Giới hạn 3–5 s cho 14–16 tuổi | Mâu thuẫn với mục tiêu "tư duy phản biện" | Thời gian theo **loại nhiệm vụ nhận thức** (DESIGN-SYSTEM §7) |
| Vòng quay cho cả lớp | 40–50 lát cắt → tên không đọc được | Vòng quay cho **tổ/nhóm ≤ 12**; cả lớp dùng **cuộn tên (slot/reel)** hoặc **đèn pha trên sơ đồ chỗ ngồi** |
| "Quyết định ở máy chủ" | Không cần cho giai đoạn 1 | Quyết định trong `domain` cục bộ bằng `Rng` được inject, ghi event |
| Một bộ câu hỏi chung cho mọi game | Không phải câu nào cũng hợp game nào | **Câu hỏi có kiểu** + game khai báo `requiresKinds` |
| Hồi hộp như nhau cho mọi học sinh | Học sinh lo âu có thể bị áp lực quá mức | **Chế độ nhẹ nhàng** theo lớp; nút "chuyền"; thêm thời gian kín đáo; không "cú lừa" ở `g1-2` |

Giữ nguyên các ý tốt: **hỏi trước – gọi tên sau** (cả lớp cùng suy nghĩ), cơ chế bắt cầu (Đạn nảy), vòng xác nhận → giải thích → cộng điểm.

## 2. Môn học × khối lớp (theo CT GDPT 2018; kiểm tra với trường cụ thể)

| Khối | Toán | Tiếng Việt / Ngữ văn | Tiếng Anh | Lịch sử | Vật lý | Hóa học |
|---|---|---|---|---|---|---|
| 1–2 | ✓ | Tiếng Việt | tùy trường | — | — | — |
| 3–5 | ✓ | Tiếng Việt | ✓ | Lịch sử & Địa lí (4–5) | trong môn Khoa học (4–5) | trong môn Khoa học (4–5) |
| 6–9 | ✓ | Ngữ văn | ✓ | Lịch sử & Địa lí | phân môn trong Khoa học tự nhiên | phân môn trong Khoa học tự nhiên |
| 10–11 | ✓ | Ngữ văn | ✓ | Lịch sử | Vật lí | Hóa học |

Nhãn câu hỏi hai cấp `subject → topic` để xử lý các môn tích hợp.

## 3. Loại câu hỏi và game tương thích

| `QuestionKind` | Mô tả | Game dùng được |
|---|---|---|
| `mcq` | Trắc nghiệm (1 hoặc nhiều đáp án đúng) | Magic Wheel, Radar Spotlight, Ticking Bomb, Ricochet, Danger Zone, Blind Ambush, Tug-of-War, Hex Conquest, Tower Defense |
| `short` | Đáp án ngắn (số/chữ/công thức, có chuẩn hóa) | các game trên, Escape Room (đáp án thành mật mã) |
| `truefalse` | Đúng/Sai | các game "gọi tên" và Tug-of-War |
| `pairs` | Ghép cặp (vế trái–vế phải) | Alchemist Match |
| `sorting` | Phân loại vào nhóm | Sorting Conveyor |
| `ordering` | Sắp thứ tự (niên đại, quy trình) | Escape Room, Timeline games |

Importer gắn `kind`; host chỉ hiện game có đủ `requiresKinds`.

## 4. Chọn học sinh (`SelectionService`)

Gọi `P` là tập học sinh **có mặt** (n = |P|), `c_i` số lần học sinh i đã làm "người trả lời chính" trong phiên, `h_i` số lượt từ lần gần nhất i bị gọi (∞ nếu chưa).

| Chế độ | Quy tắc |
|---|---|
| `uniform` (**mặc định**) | `p_i = 1/n` — bằng nhau như yêu cầu ban đầu |
| `cycle` | Túi xáo trộn (Fisher–Yates bằng `Rng`); rút hết túi mới nạp lại; người vừa gọi không đứng đầu túi mới |
| `balanced` | `w_i = max(w_min, 1/(1+α·c_i)) · cd_i`, với `cd_i = β` nếu `h_i ≤ K` ngược lại `1`; `p_i = w_i / Σw`. Mặc định `α=1, β=0.05, K=3, w_min=0.1` |

`β=0.05` chính là "an toàn giả" (vẫn còn 5% khả năng bị gọi lại → cả lớp còn tập trung); `w_min` đảm bảo không ai hoàn toàn bị loại.

**Bất biến (viết thành property test):** người vắng không bao giờ được chọn · Σp = 1 · `cycle` gọi đủ n người trước khi lặp · mỗi `draw` ghi đúng 1 event kèm `probability` tại thời điểm quay.
**Ngưỡng công bằng** (chênh lệch số lượt) đặt sau khi chạy mô phỏng ≥ 10.000 phiên, không đoán.

**Heat (chip trạng thái):** tính `r_i = p_i · n` → `recent` (r ≤ 0.5, xanh), `neutral` (giữa, vàng), `due` (r ≥ 1.5, đỏ). Hiển thị kèm hình dạng (DESIGN-SYSTEM §3).

**Bắt cầu (`rebound`)**: nếu người chính sai/hết giờ → `draw({ exclude: [primary] })` chọn người nhận lượt, điểm `assist/rebound` **cộng**, không trừ ai. "Cướp cờ" chỉ kích hoạt sau khi người chính đã trả lời xong, và có thời gian nghĩ tối thiểu.

**Quyền chuyền (thay Khiên):** học sinh được cấp khi tham gia/nỗ lực (kể cả trả lời chưa đúng nhưng có lập luận, giúp bạn). Dùng một lần để chuyền câu hỏi cho bạn mình chọn hoặc xin gợi ý. Không cho phép né hoàn toàn việc bị gọi.

## 5. Luật chung cho mọi game

1. **Hỏi trước, gọi tên sau**; luôn có thời gian nghĩ tối thiểu theo loại câu hỏi.
2. **Cộng điểm tích cực**; không bảng xếp hạng cá nhân ở `g1-2`/`g3-5`; ưu tiên điểm tổ.
3. Mọi lượt kết thúc bằng **lời giải thích** (có hình minh họa nếu có) — đó là phần học, không bỏ.
4. Giáo viên luôn có **nút thoát hiểm**: bỏ qua, quay lại, chuyển câu, tạm dừng, tắt hiệu ứng.
5. Tên học sinh được hiện trên Stage (mặc định tên gọi cho dễ đọc, giáo viên bật được tên đầy đủ). Ghi chú riêng của giáo viên chỉ ở Console.
6. Hiệu ứng "hồi hộp" (đèn pha, radar, bom) tuân thủ giới hạn nhấp nháy và có biến thể `calm`.
7. Có chế độ **giáo viên điều khiển bằng tay** (không tự chạy) cho lớp ồn hoặc cần dừng giảng.

## 6. Thứ tự xây dựng (từ rẻ/giá trị cao đến nặng)

| Thứ tự | Game | Công nghệ | Vì sao |
|---|---|---|---|
| 1 | **Magic Wheel / Cuộn tên** + luồng câu hỏi khép kín | DOM + spin-wheel hoặc GSAP | Là xương sống; kiểm chứng toàn bộ luồng, lịch sử, điểm |
| 2 | **Radar Spotlight** (đèn pha) | DOM + GSAP | Tạo hồi hộp cho cả lớp, không cần canvas |
| 3 | **Alchemist Match** | DOM + dnd-kit/Pointer Events | Cần kiểu `pairs`; kéo thả trên bảng cảm ứng |
| 4 | **Hex Conquest** | SVG tự vẽ (tọa độ axial) | Chiến thuật theo tổ; ít phụ thuộc |
| 5 | Ticking Bomb, Ricochet, Danger Zone, Blind Ambush | DOM + GSAP | Biến thể trên nền "gọi tên" |
| 6 | Tug-of-War, Escape Room | DOM | Cần thêm kiểu đầu vào/mật mã |
| 7 | **Sorting Conveyor, Tower Defense** | Phaser 4 | Nặng nhất → để sau khi đã có số đo thiết bị |

## 7. Mẫu đặc tả một game (điền trước khi code)

```
id / title:
Mục tiêu học tập (1 câu):
Khối lớp & môn phù hợp:
requiresKinds:
Số người chơi (min–max) & vai trò:
Luồng 1 lượt (≤ 6 bước):
Hồi hộp: cơ chế + biến thể calm + biến thể reduced-motion:
Điểm: ai được cộng, bao nhiêu (không âm):
Đường lui tier low:
Ngân sách mã/tài nguyên:
Điều kiện thoát hiểm cho giáo viên:
Rủi ro sư phạm / quyền riêng tư:
```
