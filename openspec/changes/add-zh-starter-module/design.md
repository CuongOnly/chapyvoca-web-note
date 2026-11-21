# Design: add-zh-starter-module

## Interfaces
- `05-source/shared/schemas/src/zh/zh-starter.schema.ts` (`@standards SEC-24, TS-02`):
  - `zhStarterPackSchema`: `{ v: 1, kind: "starter", initials, finals, tones, sandhi, radicals, strokes, rules }` (strict Zod, bounded arrays/strings).
  - `ZhStarterPack = z.output<typeof zhStarterPackSchema>`.
- `05-source/frontend/app-classroom/src/routes/learn/starter-view.tsx` (`@standards UX, MOB, rule 7, rule 8, CC-01`):
  - `export function StarterView(): ReactNode` — nạp `/packs/zh/starter.json` (kiểm Zod), 3 thẻ con (`Pinyin & Thanh điệu`, `50 Bộ thủ cơ bản`, `Nét & Thuận bút`), có ô lọc bộ thủ và nút `SpeakBtn` cho từng âm/chữ ví dụ.

## Reuse check
| Need | Existing module | Decision |
| --- | --- | --- |
| Phát âm chữ Hán / mẫu âm | `routes/learn/learn-bits.tsx` (`SpeakBtn`, `LoadState`) | Tái sử dụng trực tiếp |
| Thanh thẻ phân đoạn & thẻ Bento | `routes/learn/learn.css` + `routes/careers/careers.css` pattern | Tái sử dụng token CSS sẵn có |
| Kiểm dữ liệu gói tải từ `/packs/zh/` | `@classplay/schemas` (`parseWith`) | Tái sử dụng trực tiếp |

## Budgets affected
- `app-classroom` shell JS: **+0 B**.
- `zone-learn`: ≤ +3 KB gzip (dữ liệu nằm trong `public/packs/zh/starter.json`, chỉ tải khi người học mở `/hoc/mo-dau`).
