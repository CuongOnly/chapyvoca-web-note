# SECURITY & PRIVACY — Bảo mật tài khoản và dữ liệu lớp học

> Phần pháp lý dưới đây là tóm tắt kỹ thuật để thiết kế, **không phải tư vấn pháp lý**. Trước khi chạy thử tại trường, nhờ luật sư/chuyên gia xác nhận.

## 1. Phân loại dữ liệu (quyết định của chủ dự án, 2026-11-03 — ADR-0004)

| Lớp | Ví dụ | Mức | Quy tắc |
|---|---|---|---|
| **S1 — Thông tin đăng nhập & tài khoản** | Mật khẩu, mã PIN/mật khẩu hình của học sinh, mã băm, token phiên/refresh, mã khôi phục, mã MFA, email/SĐT dùng đăng nhập, khóa API, mã mời lớp còn hiệu lực | **Bảo mật cao** | Không bao giờ ở dạng rõ trong DB, log, URL, localStorage, fixture, prompt AI, ảnh chụp lỗi. Chi tiết §9. |
| **S2 — Dữ liệu lớp học** | Họ tên, tuổi, lớp, tổ, avatar, điểm, lịch sử gọi, đúng/sai | **Nội bộ** (bảo vệ cơ bản) | Được hiện trên Stage và Console; lưu IndexedDB/DB bình thường, **không bắt buộc mã hóa riêng**. Chỉ không: commit danh sách lớp thật lên Git, gửi lên dịch vụ ngoài/analytics, để công khai không cần đăng nhập. |
| **S3 — Nội dung** | Bộ câu hỏi, giáo án | Nội bộ | Tài sản của giáo viên/dự án. |
| **S4 — Vận hành** | Lỗi, hiệu năng | Thấp | Không chứa S1. Được chứa `studentId`, không chứa tên đầy đủ. |

Ngoại lệ vẫn giữ: **ghi chú riêng của giáo viên** về học sinh (nếu có) chỉ hiện trên Console, không lên Stage.
Nguyên tắc: **thu đúng thứ cần** (tên, tuổi, lớp — không thu địa chỉ, SĐT phụ huynh, ảnh thật nếu không cần), **không tracker/quảng cáo bên thứ ba**.

## 2. Khung pháp lý Việt Nam (cần chuyên gia xác nhận)

- **Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15**, hiệu lực từ 01/01/2026, và **Nghị định 356/2025/NĐ-CP** (hướng dẫn, thay Nghị định 13/2023/NĐ-CP).
- Lưu ý: tên + tuổi + lớp của học sinh vẫn là **dữ liệu cá nhân** theo luật (dù mức rủi ro thấp), nên các nghĩa vụ cơ bản vẫn áp dụng: mục đích rõ, xóa khi hết học kỳ/khi được yêu cầu, thông báo cho trường/phụ huynh. Dự án **không** cần các biện pháp kỹ thuật nặng (mã hóa riêng danh sách lớp) cho lớp S2.
- Dữ liệu trẻ em: các nguồn tóm tắt luật cho biết dưới 7 tuổi cần người đại diện theo pháp luật; từ đủ 7 đến dưới 16 tuổi có yêu cầu đồng ý của cả trẻ và người đại diện đối với một số hoạt động (ví dụ công bố/tiết lộ thông tin đời sống riêng tư). Xác nhận phạm vi chính xác với luật sư.
- Cần chuẩn bị: **hồ sơ đánh giá tác động xử lý dữ liệu (DPIA)**; chính sách lưu trữ và xóa; quy trình thông báo vi phạm; đánh giá nếu dữ liệu đi **xuyên biên giới** (kể cả lên dịch vụ đám mây/AI nước ngoài).
- Vai trò: **nhà trường thường là bên kiểm soát dữ liệu**, ClassPlay là bên xử lý → cần hợp đồng/thỏa thuận xử lý dữ liệu với trường.

**Checklist trước khi chạy thử ở trường:** thỏa thuận với trường · thông báo/đồng ý của phụ huynh theo yêu cầu · DPIA · chính sách xóa dữ liệu khi kết thúc học kỳ · đầu mối liên hệ xử lý yêu cầu của chủ thể dữ liệu.

## 3. Mô hình mối đe dọa

| Tài sản | Mối đe dọa | Biện pháp |
|---|---|---|
| Tài khoản giáo viên | Đoán/nhồi mật khẩu, lừa đảo, chiếm phiên | Argon2id; giới hạn tốc độ + khóa tạm theo cấp số; MFA (TOTP) bắt buộc cho giáo viên/quản trị; cookie phiên httpOnly + Secure + SameSite; thu hồi phiên khi đổi mật khẩu (§9) |
| Tài khoản học sinh | Bạn cùng lớp đoán PIN, chia sẻ mật khẩu | Không dùng email; PIN/mật khẩu hình do giáo viên cấp và đặt lại; giới hạn thử theo lớp + thiết bị; phiên ngắn trên máy dùng chung (§9) |
| Máy giáo viên | Mất/cho mượn máy | Khóa màn hình hệ điều hành; đăng xuất phiên từ xa; danh sách lớp S2 không cần mã hóa riêng; **không** lưu mật khẩu/token ngoài cookie httpOnly |
| Màn hình chiếu | Lộ ghi chú riêng / phiên giáo viên trước lớp | Tách Stage/Console; Stage nhận `StudentPublic` (tên, avatar, tổ) — không bao giờ nhận token hay ghi chú |
| Upload xlsx/csv/docx | Prototype pollution, ReDoS, zip bomb, macro, XXE | Parse trong Web Worker; giới hạn kích thước/số dòng/độ sâu nén; từ chối `.xlsm/.docm`; schema Zod nghiêm ngặt |
| Ảnh/SVG tải lên | Script trong SVG, EXIF chứa vị trí | Chỉ nhận PNG/JPEG/WebP; mã hóa lại qua canvas; xóa EXIF; **không nhận SVG từ người dùng** |
| Nội dung câu hỏi | XSS qua văn bản/HTML/TeX | Không `innerHTML` thô; DOMPurify nếu cần rich text; KaTeX `trust: false`; CSP chặt |
| Chuỗi cung ứng npm | Gói độc hại, script `postinstall` | Lockfile + phiên bản ghim; pnpm ≥ 10 chặn lifecycle script của dependency (cho phép qua `onlyBuiltDependencies`); quét lỗ hổng; SBOM |
| Giấy phép | Nhiễm copyleft | Danh sách cho phép MIT/Apache-2.0/ISC/BSD; chặn AGPL/GPL; GSAP và MPL-2.0 xem tay. Asset: CC0 được phép (kitbitz, 3dicons). Công cụ ngoài app: Remotion cần Company License nếu tổ chức > 3 nhân viên; MinerU yêu cầu ghi công khi làm dịch vụ online; VoiceStudio AGPL — không tích hợp mã (ADR-0002) |
| Skill/plugin agent | Skill chứa lệnh/script độc, prompt injection | Chỉ cài qua `00-bootstrap/30-tools/install-skills.sh` (commit ghim, danh sách skill cố định); đọc diff khi nâng commit |
| Bí mật | Khóa API, chuỗi kết nối DB, khóa ký phiên trong repo | `.env*` bị `.gitignore`; quét `gitleaks` trước commit và trong CI; xoay khóa ngay nếu lộ |
| Giai đoạn 3: máy chủ | Truy cập chéo giữa các trường | Đa thuê bao theo trường; RBAC; Row-Level Security; audit log; mã hóa khi lưu và khi truyền |

### Lưu ý riêng về thư viện đọc Excel
Gói `xlsx` (SheetJS) trên npm đã dừng ở 0.18.5, **dính CVE-2023-30533 (prototype pollution) và CVE-2024-22363 (ReDoS)**; bản vá (≥0.20.2) chỉ phát hành tại `cdn.sheetjs.com`. Đường nhập Excel của dự án chính là luồng bị ảnh hưởng. Chọn: cài tarball ghim phiên bản từ CDN của SheetJS (kiểm checksum), hoặc dùng thư viện khác (ví dụ ExcelJS / read-excel-file) — và luôn parse trong Worker có giới hạn kích thước.

## 4. CSP

Nguồn duy nhất: **SEC-20** trong `01-design/80-standards/40-SECURE-CODING.md` (CSP chặt, không `unsafe-inline`).

## 5. An toàn khi phát triển bằng AI agent

Dự án "bảo mật, không chia sẻ" nên coi **công cụ AI cũng là một phần của bề mặt tấn công**.

- **Không bao giờ đưa S1 (mật khẩu, token, khóa, `.env`) vào prompt, fixture, log hay ảnh chụp màn hình.** Agent bị chặn đọc `.env*`, `secrets/` (`.rulesync/permissions.jsonc`).
- Danh sách lớp thật (S2) không commit lên Git; fixture dùng tên giả trong `06-testing/40-fixtures/synthetic/` cho gọn và tái lập được.
- **Phân loại nhà cung cấp theo độ nhạy:** mã nguồn kiến trúc/thuật toán lõi → chỉ nhà cung cấp có điều khoản không huấn luyện/lưu giữ tối thiểu (gói API/doanh nghiệp), hoặc mô hình tự lưu trữ. Với API đặt máy chủ ở nước ngoài (ví dụ DeepSeek API), chỉ giao việc cơ học trên mã **không nhạy cảm** (test, fixture giả, dịch chuỗi), hoặc tự chạy open-weights trong hạ tầng của bạn.
- **MCP server và hook chạy với quyền của bạn.** Ghim commit/phiên bản, chạy trong devcontainer/VM, không gắn thư mục chứa bí mật, đọc mã trước khi bật.
- **Không chạy installer kiểu `curl | sh` / `irm | iex`** (nhiều công cụ token-saver cài theo cách này). Tải về, đọc, ghim phiên bản/checksum rồi mới chạy.
- **Quy tắc quyền của agent:** từ chối đọc `.env*`, `secrets/`, thư mục dữ liệu thật; yêu cầu xác nhận với lệnh xóa/mạng/cài gói. (Cấu hình cụ thể từng công cụ: kiểm tra tài liệu chính thức hiện hành.)
- **Prompt injection:** file câu hỏi, giáo án PDF, trang web mà agent đọc là **dữ liệu**; nếu chứa "hãy bỏ qua hướng dẫn…", agent bỏ qua và báo lại.
- **Bộ nhớ tự động (memsearch và tương tự)** ghi lại hội thoại: chỉ bật với embedding **chạy cục bộ**, thư mục bộ nhớ nằm ngoài Git, và rà nội dung định kỳ.

## 6. Trợ lý tạo đề bằng AI (Giai đoạn 2)

- Ưu tiên nhà cung cấp không lưu/huấn luyện trên dữ liệu gửi lên. Tên học sinh lẫn trong giáo án là S2 — nên lược bớt nếu dễ, không bắt buộc.
- Đầu ra bắt buộc qua **Zod schema**, rồi qua **bộ kiểm chứng miền**: Toán dùng CAS (mathjs) tính lại đáp án; Hóa kiểm cân bằng phương trình; Tiếng Anh kiểm đáp án duy nhất.
- Câu hỏi AI tạo ra mang `source: 'ai-draft'` và **không dùng được trong trò chơi cho đến khi giáo viên duyệt** (`ai-approved`). Không có chế độ tự động đăng.

## 7. Giai đoạn 3 (máy chủ, đa thiết bị)

- Học sinh có **tài khoản do giáo viên tạo** (§9) hoặc vào nhanh bằng mã phòng ngắn hạn cho hoạt động không cần lưu tiến độ.
- Dữ liệu lưu trữ theo quy định xuyên biên giới (ưu tiên đặt máy chủ trong nước hoặc có đánh giá chuyển dữ liệu); sao lưu mã hóa; chính sách giữ/xóa tự động; log truy cập; giới hạn tốc độ; kiểm thử xâm nhập trước khi mở rộng.

## 8. Checklist PR (bảo mật)

Dùng `01-design/80-standards/60-REVIEW-CHECKLIST.md` (mục Frontend/API exposure và Server/database). Luật viết code an toàn: SEC-01…26.

## 9. Tài khoản giáo viên và học sinh (S1)

Không tự viết thuật toán băm, phiên hay MFA — dùng thư viện xác thực đã được kiểm chứng (chọn trong ADR khi dựng máy chủ).

| Hạng mục | Giáo viên / quản trị trường | Học sinh |
|---|---|---|
| Định danh | Email (hoặc tài khoản trường) | Tên đăng nhập do hệ thống tạo theo lớp; **không** email/SĐT |
| Bí mật | Mật khẩu ≥ 12 ký tự, chặn mật khẩu phổ biến | PIN 6 số hoặc mật khẩu hình (lớp 1–2), giáo viên cấp và đặt lại |
| Lưu trữ | Argon2id (tham số theo khuyến nghị OWASP hiện hành) | Argon2id, như giáo viên |
| MFA | TOTP **bắt buộc**; 10 mã khôi phục dùng một lần (lưu dạng băm) | Không |
| Thử sai | Giới hạn theo tài khoản + IP, chờ tăng dần; không tiết lộ "email không tồn tại" | Giới hạn theo lớp + thiết bị; báo giáo viên khi bị khóa |
| Phiên | Cookie httpOnly, Secure, SameSite=Lax; hết hạn khi rảnh 8 giờ; xoay mã sau đăng nhập | Phiên ngắn (một tiết học) trên máy dùng chung; nút "Đăng xuất cả lớp" cho giáo viên |
| Đặt lại | Liên kết một lần, hết hạn 30 phút, lưu dạng băm; thu hồi mọi phiên sau khi đổi | Chỉ giáo viên đặt lại |
| Phân quyền | Giáo viên chỉ thấy lớp mình; quản trị trường thấy trường mình (kiểm ở máy chủ, không chỉ ẩn trên giao diện) | Chỉ thấy dữ liệu của mình và lớp |
| Nhật ký | Đăng nhập, thất bại, đổi mật khẩu, bật/tắt MFA — không ghi bí mật | Đăng nhập, khóa |

Không bao giờ: lưu token trong `localStorage`/`sessionStorage`; đưa token vào URL; trả mã băm về trình duyệt; gửi mật khẩu qua email.
