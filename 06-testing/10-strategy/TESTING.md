# TESTING — Chiến lược

| Tầng | Ở đâu | Lệnh | Bắt buộc khi |
|---|---|---|---|
| Unit + property (domain) | `05-source/shared/domain/test` | `pnpm test` | mọi thay đổi domain |
| Contract (repo, API) | `shared/testing` suites chạy cho mọi implementation | `pnpm test` | thêm repo/endpoint |
| Conformance game | `frontend/games/_conformance` | `pnpm test:conformance` | mọi game |
| Integration server | `backend/server/test/<feature>/<action>.int.test.ts` | `pnpm test:server` | mọi route |
| SQL | `database/90-tests` | `pnpm test:db` | mọi file SQL |
| E2E | `06-testing/20-e2e` | `pnpm test:e2e` | trước phát hành |
| Perf | `06-testing/30-performance` | `pnpm perf:smoke` | game, ui, engine-kit |

**Chống "sửa chỗ này hỏng chỗ khác":** CI và `cp-verify` chạy `turbo run test --filter=...[origin/main]` — test của phần đã đổi **và mọi phần phụ thuộc vào nó**; sửa file trong `shared/` thì chạy toàn bộ.
Mỗi `#### Scenario` trong spec = ít nhất một test cùng tên.
