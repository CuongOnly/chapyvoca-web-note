/**
 * @file 05-source/frontend/app-classroom/src/features/attendance/model.ts
 * @purpose Điểm danh hôm nay (thuần): bật/tắt "vắng" một học sinh, lọc danh sách lớp chỉ còn bạn có mặt (game và vòng quay chỉ thấy bạn có mặt — GameContext "present students only"); tổ giữ nguyên
 * @exports toggleAbsent, presentRoster, presentCount
 * @reuses routes/classroom/use-game (Roster)
 * @standards CC-01 (thuần), UX-01 (một chạm), ADR-0004 (chỉ tên gọi)
 * @change openspec/changes/attendance
 */
import type { Roster } from "../../routes/classroom/use-game";

/** Bật/tắt vắng (trả tập mới, không sửa tập cũ). */
export function toggleAbsent(absent: ReadonlySet<string>, id: string): ReadonlySet<string> {
  const next = new Set(absent);
  if (next.has(id)) next.delete(id); else next.add(id);
  return next;
}

/** Danh sách chỉ còn bạn có mặt (giữ nguyên đối tượng khi không ai vắng — không gắn lại game vô ích). */
export function presentRoster(roster: Roster, absent: ReadonlySet<string>): Roster {
  if (absent.size === 0) return roster;
  return { ...roster, students: roster.students.filter((s) => !absent.has(s.id)) };
}

/** Số bạn có mặt. */
export function presentCount(roster: Roster, absent: ReadonlySet<string>): number {
  return roster.students.filter((s) => !absent.has(s.id)).length;
}
