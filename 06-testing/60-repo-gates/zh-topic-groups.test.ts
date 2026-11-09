/**
 * @file 06-testing/60-repo-gates/zh-topic-groups.test.ts
 * @purpose Nhóm chủ đề: MỌI chủ đề thật trong 6 gói mẫu câu đều khớp một luật (không rơi lưới), mỗi cấp có ≥ 4 nhóm, các ca dễ nhầm ("truyền thông" ≠ "truyền thống", "Giao tiếp công sở", "Thành ngữ HSK 5") vào đúng nhóm
 * @exports -
 * @reuses content/zh (matchTopicGroup, topicGroupOf, TOPIC_GROUPS), public/packs/zh (dữ liệu thật, chỉ đọc)
 * @standards CC-13, TS-03
 * @change openspec/changes/add-hsk-topic-groups
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { matchTopicGroup, TOPIC_GROUPS, topicGroupOf } from "../../05-source/frontend/content/src/zh/topic-groups";
import { ROOT } from "./run-tool";

const PACKS = join(ROOT, "05-source/frontend/app-classroom/public/packs/zh");
const topicsOf = (level: string): string[] => {
  const raw: unknown = JSON.parse(readFileSync(join(PACKS, `sentences-${level}.json`), "utf8"));
  const rows: unknown = Reflect.get(Object(raw), "rows");
  return Array.isArray(rows) ? rows.map((r: unknown) => String(Reflect.get(Object(r), 4))) : [];
};
const LEVELS = ["1", "2", "3", "4", "5", "6"];

describe("topic groups", () => {
  it("every real sentence topic matches a rule", () => {
    const missing = [...new Set(LEVELS.flatMap(topicsOf))].filter((t) => matchTopicGroup(t) === null);
    expect(missing).toEqual([]);
  });

  it("each level spreads over at least 4 groups", () => {
    for (const lv of LEVELS) expect(new Set(topicsOf(lv).map(topicGroupOf)).size).toBeGreaterThanOrEqual(4);
  });

  it("tricky topics land in the intended group", () => {
    expect(topicGroupOf("Truyền thông & Dư luận số")).toBe("khoa-hoc");
    expect(topicGroupOf("Văn hóa truyền thống")).toBe("van-hoa");
    expect(topicGroupOf("Giao tiếp công sở")).toBe("hoc-tap");
    expect(topicGroupOf("Thành ngữ HSK 5 & Điển cố")).toBe("van-hoa");
    expect(topicGroupOf("Chào hỏi & Tạm biệt")).toBe("giao-tiep");
    expect(topicGroupOf("Ăn uống & Gọi món")).toBe("an-uong");
    expect(topicGroupOf("Sân bay & Máy bay")).toBe("di-lai");
    expect(topicGroupOf("Đàm phán thương mại")).toBe("kinh-doanh");
    expect(topicGroupOf("không có trong luật")).toBe("doi-song");
    expect(TOPIC_GROUPS).toHaveLength(8);
  });
});
