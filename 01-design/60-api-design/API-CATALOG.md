# API-CATALOG — Một hành động, một tên, bốn tầng

Quy ước: tên hành động kebab-case `<động-từ>-<danh-từ>`. Ghi → hàm `api.<động_từ>_<danh_từ>`; đọc `get-<x>` → view `report.<x>`.
Tìm mọi chỗ liên quan: `grep -r "start-session"` ra đúng 5–6 file, mỗi file một việc.

| Hành động | HTTP | Hợp đồng (dùng chung) | Frontend | Backend (route · service · db) | Database |
|---|---|---|---|---|---|
| `create-class` | POST /classes | `shared/schemas/src/api/classes/create-class.contract.ts` | `frontend/api-client/src/endpoints/classes/create-class.api.ts` | `backend/server/src/modules/classes/create-class/` | `api.create_class` |
| `import-roster` | POST /classes/:classId/roster | `shared/schemas/src/api/classes/import-roster.contract.ts` | `frontend/api-client/src/endpoints/classes/import-roster.api.ts` | `backend/server/src/modules/classes/import-roster/` | `api.import_roster` |
| `get-classes` | GET /classes | `shared/schemas/src/api/classes/get-classes.contract.ts` | `frontend/api-client/src/endpoints/classes/get-classes.api.ts` | `backend/server/src/modules/classes/get-classes/` | `report.classes` |
| `start-session` | POST /sessions | `shared/schemas/src/api/sessions/start-session.contract.ts` | `frontend/api-client/src/endpoints/sessions/start-session.api.ts` | `backend/server/src/modules/sessions/start-session/` | `api.start_session` |
| `sync-events` | POST /sessions/:sessionId/events | `shared/schemas/src/api/sessions/sync-events.contract.ts` | `frontend/api-client/src/endpoints/sessions/sync-events.api.ts` | `backend/server/src/modules/sessions/sync-events/` | `api.sync_events` |
| `award-points` | POST /sessions/:sessionId/awards | `shared/schemas/src/api/sessions/award-points.contract.ts` | `frontend/api-client/src/endpoints/sessions/award-points.api.ts` | `backend/server/src/modules/sessions/award-points/` | `api.award_points` |
| `undo-event` | POST /sessions/:sessionId/undo | `shared/schemas/src/api/sessions/undo-event.contract.ts` | `frontend/api-client/src/endpoints/sessions/undo-event.api.ts` | `backend/server/src/modules/sessions/undo-event/` | `api.undo_event` |
| `get-team-totals` | GET /reports/team-totals | `shared/schemas/src/api/reports/get-team-totals.contract.ts` | `frontend/api-client/src/endpoints/reports/get-team-totals.api.ts` | `backend/server/src/modules/reports/get-team-totals/` | `report.team_totals` |
| `get-student-calls` | GET /reports/student-calls | `shared/schemas/src/api/reports/get-student-calls.contract.ts` | `frontend/api-client/src/endpoints/reports/get-student-calls.api.ts` | `backend/server/src/modules/reports/get-student-calls/` | `report.student_calls` |
| `get-session-timeline` | GET /reports/sessions/:sessionId/timeline | `shared/schemas/src/api/reports/get-session-timeline.contract.ts` | `frontend/api-client/src/endpoints/reports/get-session-timeline.api.ts` | `backend/server/src/modules/reports/get-session-timeline/` | `report.session_timeline` |
| `get-health` | GET /health | `shared/schemas/src/api/health/get-health.contract.ts` | `frontend/api-client/src/endpoints/health/get-health.api.ts` | `backend/server/src/modules/health/get-health/` | `(db ping)` |

Đăng nhập (`sign-in`, `verify-totp`, `sign-out`) do Better Auth xử lý: frontend có file riêng trong `endpoints/auth/`, backend chỉ mount thư viện (`core/auth/auth-plugin.ts`).
Thêm hành động mới: `pnpm new action <feature>/<action>` sinh đủ các file trên + dòng trong bảng này (planned, change scaffold-monorepo).
