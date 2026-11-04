# ALG — Thuật toán được duyệt (chọn theo bài toán, không tự chế)

> Nguyên tắc: dùng thuật toán khi nó cho **đúng hơn** (công bằng, không lệch, không trùng, không mất dữ liệu) hoặc **nhanh hơn ở cỡ dữ liệu thật**.
> Với dữ liệu nhỏ mà thuật toán không đổi kết quả, giữ cách đơn giản (CC sạch hơn). Mỗi mục ghi cỡ `n` thực tế để quyết định.
> Code mới giải bài toán có trong bảng phải dùng đúng mã ALG đó; muốn đổi → ADR.

## A. Ngẫu nhiên và chọn học sinh (đúng đắn quan trọng hơn tốc độ)
| ID | Bài toán | Thuật toán | Độ phức tạp | Vì sao an toàn | File sở hữu | Test |
|---|---|---|---|---|---|---|
| ALG-01 | Chọn có trọng số | Trọng số **số nguyên cố định** (×10⁶), tổng tiền tố + tìm nhị phân. n > 1 000 thì dùng cây Fenwick | dựng O(n), chọn O(log n) | Σp đúng tuyệt đối, không trôi số thực; xác suất ghi log tái hiện được | `shared/domain/src/selection/weighted-pick.ts` | property: tần suất ≈ p (χ², 10⁵ lần) |
| ALG-02 | Số nguyên ngẫu nhiên trong [0, n) | Phương pháp Lemire (nhân 64-bit + loại bỏ) | O(1) kỳ vọng | Không lệch modulo (`x % n` làm em đầu danh sách được gọi nhiều hơn) | `shared/domain/src/rng/bounded-int.ts` | χ² trên n = 7, 41 |
| ALG-03 | PRNG có seed cho game | **xoshiro128\*\*** seed bằng SplitMix32 từ 128 bit `crypto.getRandomValues`; seed ghi vào sự kiện `game.started` | O(1) | Chất lượng thống kê tốt hơn mulberry32; tái hiện mọi lượt khi kiểm tra. **Không** dùng cho bảo mật (SEC-16) | `shared/domain/src/rng/seeded-rng.ts` | vector chuẩn + cùng seed cùng dãy |
| ALG-04 | Xáo trộn, chế độ `cycle` | Fisher–Yates (Durstenfeld) dùng ALG-02; đầu túi mới không trùng người cuối túi cũ (đổi chỗ 1 lần) | O(n) | Mọi hoán vị đồng xác suất; đủ n người trước khi lặp | `shared/domain/src/selection/mode.cycle.ts` | property: phủ đủ, không lặp ở ranh giới |
| ALG-05 | Chế độ `balanced`, heat | Công thức GAME-DESIGN-RULES §4 tính bằng số nguyên cố định | O(n) | Không ai có xác suất 0 (`w_min`), có cool-down | `selection/mode.balanced.ts`, `heat.ts` | property: p > 0 với mọi người có mặt |
| ALG-06 | Kiểm công bằng | Mô phỏng 10 000 phiên, đo `max − min` lượt gọi và hệ số Gini; khóa ngưỡng vào test | O(sessions·n) | Phát hiện thay đổi làm lệch công bằng | `shared/domain/test/fairness.sim.test.ts` | ngưỡng đã khóa |

## B. Chấm đáp án
| ID | Bài toán | Thuật toán | Độ phức tạp | Vì sao an toàn | File sở hữu |
|---|---|---|---|---|---|
| ALG-07 | Chuẩn hóa đáp án | Unicode **NFC** → bỏ khoảng trắng thừa → `toLocaleLowerCase("vi")`; số so bằng **thập phân dạng chuỗi → BigInt có tỉ lệ** (không so float); công thức hóa học → bảng đếm nguyên tố | O(len) | "0.1+0.2" không sai; "Hà Nội" gõ tổ hợp dấu khác vẫn khớp | `shared/domain/src/answers/normalize.ts` |
| ALG-08 | Chấp nhận lỗi gõ (khi GV bật) | Damerau–Levenshtein **có ngưỡng k** (chỉ tính dải 2k+1), tùy chọn bỏ dấu | O(len·k) | Dừng sớm khi vượt k; không chấm nhầm câu dài | `shared/domain/src/answers/fuzzy-match.ts` |

## C. Sự kiện, đồng bộ, nhiều thiết bị
| ID | Bài toán | Thuật toán | Độ phức tạp | Vì sao an toàn | File sở hữu |
|---|---|---|---|---|---|
| ALG-09 | Thứ tự sự kiện giữa thiết bị | **Hybrid Logical Clock** (thời gian vật lý + bộ đếm logic) + tie-break `(deviceId, seq)`; chống trùng bằng khóa `deviceId:seq` | O(1)/sự kiện | Đồng hồ máy lệch vẫn đúng thứ tự nhân quả; gửi lại không trùng | `shared/domain/src/events/hlc.ts`, `event-log.ts` |
| ALG-10 | Tổng điểm, lịch sử | **Fold tăng dần** (mỗi sự kiện xử lý 1 lần) + snapshot mỗi 500 sự kiện; tập khóa bị `override.applied` hủy | O(1)/sự kiện, phát lại O(k) từ snapshot | Không phát lại toàn bộ log mỗi lần hiển thị | `shared/domain/src/events/replay.ts`, `scoring/totals.ts` |
| ALG-11 | Gửi lại khi lỗi mạng | Backoff lũy thừa **full jitter** (trần 30 s), lô ≤ 500, idempotent; ngắt mạch sau 5 lần lỗi liên tiếp | O(1) | Không dồn tải khi server phục hồi; không cộng điểm 2 lần | `frontend/api-client/src/sync/outbox-scheduler.ts`, `http/retry.ts` |
| ALG-19 | Gọi API trùng | **Single-flight** (gộp các GET giống nhau đang chạy) + debounce ô tìm kiếm | O(1) | Không bắn 10 request giống nhau khi bấm nhanh | `frontend/api-client/src/http/single-flight.ts` |

## D. Hiệu năng hiển thị
| ID | Bài toán | Thuật toán | Độ phức tạp | Ghi chú | File sở hữu |
|---|---|---|---|---|---|
| ALG-12 | Hạt, vật thể nhiều | **Object pool** + struct-of-arrays (`Float32Array`), 0 cấp phát mỗi khung; **một** vòng rAF điều phối cho cả app | O(active)/khung | Tránh GC giật hình trên máy yếu | `frontend/engine-kit/src/fx/particle-pool.ts`, `scheduler/frame-loop.ts` |
| ALG-13 | p95 thời gian khung | Ring buffer cố định 120 mẫu + **quickselect** | O(n) thay vì sắp xếp O(n log n) | Có trễ (hysteresis) để không nhảy tier liên tục | `frontend/engine-kit/src/quality/frame-sampler.ts`, `governor.ts` |
| ALG-16 | Danh sách dài | Hiển thị cửa sổ (virtualization) khi > 50 dòng | O(visible) | | `frontend/ui/src/react/virtual-list.tsx` |

## E. Tìm kiếm, nhập file, server
| ID | Bài toán | Thuật toán | Độ phức tạp | Ghi chú | File sở hữu |
|---|---|---|---|---|---|
| ALG-14 | Giới hạn tần suất | **Token bucket** cho API; cửa sổ trượt theo tài khoản + IP cho đăng nhập | O(1) | | `backend/server/src/core/security/rate-limit.ts` |
| ALG-15 | Tìm câu hỏi | **Chỉ mục ngược** token đã chuẩn hóa (ALG-07, có bản bỏ dấu) + tiền tố bằng mảng đã sắp xếp + tìm nhị phân; cache **LRU** 50 truy vấn | O(log V + kết quả) | Thay cho lọc tuần tự mọi câu mỗi lần gõ | `shared/domain/src/search/question-index.ts`, `lru-cache.ts` |
| ALG-17 | Nhập file | Đọc **dạng luồng**, dừng sớm khi vượt giới hạn; kiểm tỉ lệ giải nén (chống zip bomb) | O(rows) | Không nạp cả file vào RAM | `frontend/content/src/pipeline/*` |
| ALG-18 | Phân trang, dữ liệu lớn | Keyset pagination; phân vùng `events` theo tháng (giai đoạn D3) | O(log N + page) | SQL-10 | `database/50-views/report/*` |

## F. Cách dùng mục này
- `cp-design`: mục **Interfaces** ghi mã ALG cho mỗi hàm giải bài toán có trong bảng; mục mới cần ADR.
- `cp-test`: mỗi ALG có test thuộc tính (property) hoặc vector chuẩn; ALG-01/02/03/04 bắt buộc thống kê χ².
- `cp-review`: diff tự viết lại thuật toán đã có (ví dụ `Math.random() * n`, `% n`, sắp xếp để lấy p95, lọc tuần tự câu hỏi) → BLOCK, trích mã ALG.
