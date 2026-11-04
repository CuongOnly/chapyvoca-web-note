# GITHUB-REFERENCES — Repo đã kiểm (ngày kiểm, giấy phép, quyết định)

> Chi tiết lý do ở ADR tương ứng. "Dùng" = đã đưa vào dự án; "Có điều kiện" = dùng khi cần, theo điều kiện ghi kèm.

## Frontend & chuyển động
| Repo | Giấy phép | Quyết định | ADR |
|---|---|---|---|
| emilkowalski/skills | MIT | Dùng (skill agent) | 0002 |
| greensock/gsap-skills (+ GSAP) | MIT / GSAP no-charge | Dùng | 0002 |
| diffusionstudio/lottie (text-to-lottie) | MIT | Dùng (máy tác giả) | 0002 |
| cth9191/animate | MIT | Có điều kiện (video bài học, cài khi cần) | 0002 |
| KilledByAPixel/ZzFX | MIT | Dùng lúc build (tạo hiệu ứng âm thanh) | 0007 |
| cloudai-x/threejs-skills | MIT | Có điều kiện (chỉ khi cần 3D) | 0002 |
| goldfire/howler.js · tonistiigi/audiosprite | MIT | Không (thay bằng AudioManager + ffmpeg) | 0007 |
| kitbitz.art · 3dicons.co | CC0 | Dùng (tài nguyên) | 0002 |

## Backend & database
| Repo / thư viện | Giấy phép | Quyết định | ADR |
|---|---|---|---|
| fastify/fastify | MIT | Dùng | 0005 |
| better-auth/better-auth | MIT | Dùng (bản ổn định 1.x) | 0005 |
| brianc/node-postgres (`pg`) | MIT | Dùng (wrapper gọi api.* / report.*) | 0008 |
| postgres/postgres 18 | PostgreSQL | Dùng | 0005 |
| drizzle-team/drizzle-orm | Apache-2.0 | Không (không truy cập bảng) | 0008 |
| opendatalab/MinerU | Apache-2.0 + điều khoản | Có điều kiện (giai đoạn 2, dịch vụ riêng) | 0002 |
| debpalash/VoiceStudio | AGPL-3.0 | Không tích hợp mã | 0002 |

## Quy trình agent & công cụ
| Repo | Giấy phép | Quyết định | ADR |
|---|---|---|---|
| dyoshikawa/rulesync | MIT | Dùng | 0003 |
| Fission-AI/OpenSpec | MIT | Dùng | 0003 |
| obra/superpowers (4 skill) | MIT | Dùng | 0003 |
| evilmartians/lefthook | MIT | Dùng | 0003 |
| lirantal/repolyze | Apache-2.0 | Có điều kiện (báo cáo định kỳ) | 0002 |
| riponcm/projectmem · mvschwarz/openrig | MIT / Apache-2.0 | Để sau | 0003 |
| thedotmack/claude-mem · claude-task-master | Apache / MIT+Commons Clause | Không | 0003 |

Thêm repo mới: kiểm license, ngày commit cuối, cách cài (không `curl | sh`), rồi ghi một dòng ở đây + ADR nếu đổi stack.
