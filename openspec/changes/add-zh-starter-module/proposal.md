# Proposal: Phần Mở đầu trước HSK 1 — Pinyin, 50 Bộ thủ & Quy tắc nét viết (M3)

## Why
- Người mới học tiếng Trung chưa biết đọc Pinyin, thanh điệu, bộ thủ hay thứ tự nét sẽ rất bỡ ngỡ khi vào thẳng Từ vựng HSK 1.
- Chủ sở hữu yêu cầu bổ sung một phần **Mở đầu** nằm ngay trước HSK 1, có phát âm trực tiếp, gọn nhẹ trên điện thoại và dùng chung quy trình gói tĩnh + quản trị.

## Options
1. **Option A (Chosen) — Gói tĩnh `/packs/zh/starter.json` kiểm Zod + góc `/hoc/mo-dau` đứng đầu `LEARN_TABS` + nút dẫn ngay trước HSK 1**: Tải lười khi mở mục Mở đầu (+0 B vào shell JS), hoạt động offline-first, tái sử dụng `SpeakBtn` và thiết kế Segmented Pill sẵn có.
2. **Option B — Nhúng cứng dữ liệu Pinyin/Bộ thủ trực tiếp vào mã TSX**: Tăng dung lượng bundle `zone-learn` và khó cập nhật/xuất dữ liệu sau này.

## What Changes
- **Data pack**: `05-source/frontend/app-classroom/public/packs/zh/starter.json` gồm 3 phần:
  1. **Pinyin & Thanh điệu**: 21 thanh mẫu, 36 vận mẫu, 4 thanh điệu + thanh nhẹ, 3 quy tắc biến điệu (`一`, `不`, hai thanh 3).
  2. **50 Bộ thủ cơ bản nhất**: bộ thủ, biến thể, tên Hán Việt, nghĩa tiếng Việt, số nét, chữ ví dụ HSK 1.
  3. **Nhập môn chữ Hán**: 8 nét cơ bản và 7 quy tắc thuận bút kèm chữ ví dụ.
- **Schema**: `zhStarterPackSchema` trong `@classplay/schemas`.
- **UI**: `starter-view.tsx` + gắn vào `learn-tabs.ts` (vị trí đầu tiên trước Từ vựng HSK 1), `learn-page.tsx`, và nút dẫn `🌱 Mở đầu` ngay trước chip HSK 1 trên `deck-view.tsx`.
- **i18n**: bổ sung khoá `vi.json` và `en.json`.

## Out of scope
- Không thêm thư viện viết tay canvas nặng (giữ ngân sách JS `zone-learn`).
- Bổ sung hội thoại chuyên ngành cho 12 nghề nghiệp thuộc M4 (`enrich-career-lessons`).
