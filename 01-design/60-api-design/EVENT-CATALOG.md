# EVENT-CATALOG — Sự kiện chỉ-thêm (nguồn sự thật cho điểm, lịch sử, báo cáo)

| type | payload chính | Ai tạo | Dùng ở |
|---|---|---|---|
| `attendance.set` | studentId, present | feature attendance | chọn học sinh |
| `draw.made` | studentId, mode, probability | domain selection | student-calls, heat |
| `question.shown` | questionId | game/host | timeline |
| `answer.judged` | questionId, studentId, verdict | Console | timeline |
| `points.awarded` | teamId, studentId?, points ≥ 0, role | domain scoring / api.award_points | team-totals |
| `override.applied` | target {deviceId, seq}, reason | undo-event | mọi view (bỏ sự kiện bị hủy) |
| `pass.granted` / `pass.used` / `lifeline.used` | studentId | lesson-run | timeline |
| `game.started` / `game.finished` | gameId, summary? | host | timeline |
Định dạng: `05-source/shared/schemas/src/event.schema.ts`. Khóa đồng bộ: `(deviceId, seq)`.
