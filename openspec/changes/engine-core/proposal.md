## Why
Mỗi game cần cùng một bộ công cụ: dọn dẹp tuyệt đối khi huỷ (rule 4), một vòng rAF duy nhất, tự hạ chất lượng trên máy yếu,
chuyển động theo token và hạt pháo giấy không cấp phát mỗi khung — để game nhỏ, mượt và không rò bộ nhớ trên bảng thông minh.

## What Changes
- `scope`: đăng ký listener/timer/rAF/animation/child scope; `dispose()` giải phóng hết, idempotent, gắn với AbortSignal.
- `frame-loop`: MỘT vòng requestAnimationFrame cho cả app, task có ưu tiên, tự dừng khi không còn task (ALG-12).
- `quality`: ring buffer 120 mẫu + quickselect p95 (ALG-13), governor hạ/nâng tier có trễ, probe tier ban đầu.
- `motion`: easing/duration từ token, `animate()` qua WAAPI (bậc 1) tôn trọng reduced-motion + scope, preset pop/floatIn/stagger/spinTo.
- `fx/particle-pool`: hạt canvas dạng struct-of-arrays (Float32Array), 0 cấp phát mỗi khung, giới hạn theo tier.

## Options
1. **Module thuần + scope tiêm vào (chọn)** — không thư viện mới; game nào cũng dùng chung; dễ test rò rỉ.
2. Dùng GSAP cho mọi chuyển động — mạnh nhưng nặng cho UI đơn giản; GSAP để dành cho timeline trong game.
3. Mỗi game tự quản lý — lặp code, dễ rò listener (vi phạm rule 4).

## Out of scope
Asset loader (→ engine-audio / media), GameHost + registry + context factory (→ change `game-host`), stage-channel (đã có).

## Impact
- Package engine-kit (+ token generator). Size: M. Standards: ALG-12, ALG-13, rule 4, rule 8, MOTION-MEDIA §1.
