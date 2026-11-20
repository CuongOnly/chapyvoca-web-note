# Design: deploy-admin-separate

## Interfaces
- `00-bootstrap/30-tools/web/assemble-site.mjs` (`@standards SEC-14, CC-01, ADR-0013 §5`):
  - `export interface AssemblePaths { readonly classroomDist: string; readonly adminDist: string; readonly outDir: string }`
  - `export interface AssembleResult { readonly classroomFiles: number; readonly adminFiles: number; readonly outDir: string }`
  - `export function assembleSite(paths?: Partial<AssemblePaths>): AssembleResult` — xóa `outDir`, chép `classroomDist` → `outDir`, chép `adminDist` → `join(outDir, "admin")`, kiểm tra tồn tại `index.html` ở cả hai gốc, từ chối mọi tệp `.map` (SEC-14), trả về số tệp đã ghép.
  - CLI (`pnpm build:site`): chạy `assembleSite()` với đường dẫn mặc định (`05-source/frontend/app-classroom/dist`, `05-source/frontend/app-admin/dist`, `dist-site`).

## Reuse check
| Need | Existing module / pattern | Decision |
| --- | --- | --- |
| Quét rò rỉ bí mật & `.map` trên bundle | `00-bootstrap/30-tools/security/scan-bundle.mjs` | Tái sử dụng trực tiếp (nhận tham số `dist` qua argv) |
| Kiểm soát ngân sách JS `app-classroom` | `00-bootstrap/30-tools/web/js-budget.mjs` | Giữ nguyên — đọc `app-classroom/dist/assets`, không bị ảnh hưởng bởi `dist-site/` |
| Ngăn `app-classroom` nhập `app-admin` | `.dependency-cruiser.cjs` | Giữ nguyên — đã chặn chéo layer |
| Ghép 2 bản build cho Vercel | Chưa có | Mới (`assemble-site.mjs`, ~40 dòng, dùng `node:fs` thuần, 0 dependency) |

## Rejected approaches
- Không chép `app-admin/dist` vào bên trong `05-source/frontend/app-classroom/dist` để `app-classroom/dist` luôn tinh khiết cho Workbox precache và `js-budget`.
- Không thêm runtime dependency hay framework router trên Vercel.

## Budgets affected
- `app-classroom` shell JS / zone JS: **+0 B** (không thêm bất kỳ byte nào vào `app-classroom`).
- `app-admin`: giữ nguyên bundle riêng, quét `security:scan-bundle` riêng trên `05-source/frontend/app-admin/dist`.
