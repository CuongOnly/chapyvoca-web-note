# STRUCTURE — Cấu trúc mã nguồn, chỗ đặt code và điểm dùng lại

> Mọi file khung đã có phần đầu `@purpose · @exports · @reuses · @change`. Agent đọc phần đầu (10 dòng) hoặc `pnpm repo:map`, không đọc cả thư mục.
> Trạng thái: **khung, chưa có code**. Code được viết qua các OpenSpec change ghi trong `@change`.

## 1. Quản lý dự án theo cây cha → con → cháu → chắt
| Cha (lĩnh vực) | Con (đánh số 10, 20, 30… để chèn thêm) | Cháu / chắt |
|---|---|---|
| `00-bootstrap` khởi động chung | `10-setup` · `20-workflow` · `30-tools` + `STATE.md`, `LESSONS.md` | script, env mẫu |
| `01-design` thiết kế chung FE+BE | `10-architecture` · `20-ui-ux` · `30-pedagogy` · `40-security` · `50-performance` · `60-api-design` · `70-references` | ADR, catalog, prototype |
| `02-backend` phase backend | `10-phases/10-B0 … 60-B5` | `PHASE.md` mỗi phase |
| `03-frontend` phase frontend | `10-phases/10-F0 … 60-F5` | `PHASE.md` |
| `04-database` phase database | `10-phases/10-D0 … 50-D4` | `PHASE.md` |
| `05-source` mã nguồn | `shared` · `frontend` · `backend` · `database` | package → module → file đơn nhiệm |
| `06-testing` | `10-strategy` · `20-e2e` · `30-performance` · `40-fixtures` | test xuyên nhiều phần |
| `07-deployment` | `10-environments` · `20-ci-cd` · `30-docker` · `40-release` · `50-operations` | |
| `08-features` bản đồ tính năng | `F01-…` → `FEATURE.md` (file FE/BE/DB của tính năng + ảnh hưởng) | |
| `09-docs` | `INDEX.md` tự sinh (`pnpm docs:index`) | |
| `10-other` | `assets` · `archive` | |
`openspec/` và các file công cụ (AGENTS.md, .rulesync/, .github/…) bắt buộc ở gốc repo.

## 2. Mã nguồn `05-source`
```
shared/      contracts · schemas (Zod + api/<feature>/<action>.contract.ts) · domain · testing
frontend/    app-classroom (features/<tên>/{index,model,view,test}) · games/ · engine-kit · ui · content · storage
             api-client: http/{request,retry,result,error-map} + endpoints/<feature>/<action>.api.ts + sync/
backend/     server/src/core/{app,config,db,http,auth,security,observability} + modules/<feature>/<action>/{route,service,db}.ts
             jobs/<job>/{job,db}.ts · ingest/ (giai đoạn 2)
database/    00-roles · 10-schemas · 15-auth · 20-tables · 30-security · 40-functions/{app,api,maint} · 50-views/report
             · 60-grants · 70-migrations · 80-seeds · 90-tests/{api,security,invariants}
```
Không đánh số bên trong mã (trừ `database/`, nơi số = thứ tự chạy).

### Khuôn sinh sẵn (đổi tên là dùng được)
| Loại | Khuôn | Lệnh |
|---|---|---|
| Game | `frontend/games/_template` | `pnpm new game <id>` |
| Tính năng màn giáo viên | `frontend/app-classroom/src/features/_template` | `pnpm new feature <tên>` |
| Hành động API (đủ 5 tầng) | contract + `.api.ts` + `modules/_template/_action/{route,service,db}` + SQL + test | `pnpm new action <feature>/<action>` |

## 3. Bảng "cần X thì dùng Y" (tránh viết lại)
| Cần | Dùng | Không được |
|---|---|---|
| Chọn ngẫu nhiên có trọng số | `domain/selection/weighted-pick` | tự viết vòng `Math.random()` |
| Dọn listener/timer/rAF/animation | `engine-kit/scope` | tự giữ mảng listener trong game |
| Hiệu ứng chuyển động | `engine-kit/motion/presets` (pop, squash, spin-to…) | keyframes mới cho thứ đã có preset |
| Pháo giấy, hạt | `engine-kit/fx/particle-pool` | canvas riêng mỗi game |
| Âm thanh | `ctx.audio` (AudioManager) | `new AudioContext`, `<audio>` riêng |
| Thẻ câu hỏi, đáp án, vòng thời gian, chip học sinh | `ui/stage/*` | dựng lại DOM trong game |
| Kiểm dữ liệu vào | `schemas/*` | kiểm tay từng trường |
| Nhập file mới | `content/pipeline` + reader + schema | parser riêng |
| Lưu dữ liệu | cổng `storage/ports/*` | gọi Dexie trực tiếp từ feature |
| Gọi server | `api-client/src/endpoints/<feature>/<action>.api.ts` (một file mỗi hành động) | viết URL tay, gộp nhiều endpoint một file |
| Đọc/ghi DB ở server | `modules/<feature>/<action>/db.ts` → `core/db/call-function` / `read-view` | SQL bảng trong route/service |
| Test game/repo/module | `testing/*` (fake ctx, conformance, contract suite, withTestDb) | fake riêng trong từng test |

**Luật ba lần:** đoạn logic giống nhau xuất hiện lần thứ ba → tách vào package sở hữu (cột "Dùng") ngay trong change đó.

## 4. Quy ước giúp tìm lỗi nhanh
- Tên file nói trách nhiệm: `selection-service.ts`, `mode.balanced.ts`, `*.dexie.ts`, `*.memory.ts`, `*.property.test.ts`, `*.int.test.ts`.
- Mỗi package chỉ export qua `src/index.ts`; không import sâu sang package khác (dependency-cruiser chặn).
- Logic tách khỏi hiển thị: `logic/` và `model.ts` test được không cần trình duyệt; `scene/` và `view.tsx` chỉ vẽ.
- Lỗi có mã: server đổi SQLSTATE → HTTP + khóa i18n ở MỘT chỗ (`plugins/errors.ts`).
- Mỗi package có `AGENTS.md` ≤ 30 dòng: mục đích, được import gì, bất biến, lệnh test.

## 5. Một file, một nhiệm vụ — và sửa chỗ này không hỏng chỗ khác
1. **Đơn nhiệm:** mỗi file làm đúng một việc ghi ở `@purpose`. Cần thêm việc thứ hai → file mới. Thư mục = một mảng chức năng, có `index.ts` là cửa duy nhất.
2. **Tên đối xứng xuyên tầng:** một hành động mang cùng một tên ở mọi tầng (`start-session.contract.ts` → `start-session.api.ts` → `modules/sessions/start-session/` → `api.start_session` → `90-tests/api/start-session.test.sql`). Bảng đầy đủ: `01-design/60-api-design/API-CATALOG.md`.
3. **Ba lớp trong backend:** `route.ts` chỉ HTTP · `service.ts` chỉ nghiệp vụ · `db.ts` gọi đúng MỘT hàm/view SQL. Không lớp nào nhảy cóc.
4. **Hợp đồng dùng chung:** frontend và backend import cùng `*.contract.ts` → đổi hợp đồng thì cả hai cùng báo lỗi biên dịch, không lệch âm thầm.
5. **Cửa duy nhất:** import package khác chỉ qua `src/index.ts`; module trong package chỉ qua `index.ts` của module đó (dependency-cruiser chặn).
6. **Biết ảnh hưởng trước khi sửa:** `08-features/README.md` + `pnpm impact <file>` (liệt kê mọi file phụ thuộc, planned). Sửa `shared/` → chạy toàn bộ test; sửa chỗ khác → test của phần đổi + phần phụ thuộc (`turbo --filter=...[origin/main]`).
7. **Test theo tầng:** mỗi hành động có test ở cả 3 tầng (contract, tích hợp server, SQL). Lỗi hiện ra ở đúng tầng gây ra nó.
