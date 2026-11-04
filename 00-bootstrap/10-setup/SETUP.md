# SETUP — Máy mới chạy được trong 10 phút

1. Cài: Node.js ≥ 22.18, pnpm 10, Git + Git LFS, ffmpeg (có libopus, libsvtav1), Docker (PostgreSQL cục bộ).
2. `git lfs install && pnpm install` (cài rulesync, OpenSpec, lefthook và bật git hook).
3. `pnpm agents:check && pnpm spec:validate` — phải xanh.
4. Backend cục bộ: `docker compose -f 07-deployment/30-docker/compose.dev.yml up -d` rồi `pnpm db:apply` (sau change db-data-layer).
5. Sao chép `10-setup/env/*.env.example` thành `.env` tương ứng; **không bao giờ commit `.env`**.
6. Mở agent bất kỳ, gõ yêu cầu (hoặc `/cp-do …`, Codex `$cp-do …`).
