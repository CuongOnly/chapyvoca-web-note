/**
 * @file 05-source/frontend/app-classroom/test/learned-progress.test.ts
 * @purpose Tiến độ "đã học": phân loại chưa học / đã học / cần ôn / đã thuộc, đếm + lọc; luyện dịch câu ví dụ đúng → chỉ các từ có trong câu (từ dài trước, không cộng nhầm chữ đơn trong từ ghép); % làm tròn xuống, không báo 100 % khi chưa đủ
 * @exports -
 * @reuses routes/learn/learned-filter, routes/practice/practice-record, routes/shared/progress-meter
 * @standards CC-13, TS-03
 * @change openspec/changes/add-learned-progress
 */
import { recordReview, type SrsProgress } from "@classplay/domain";
import { describe, expect, it } from "vitest";
import { countBy, filterBy, statusOf } from "../src/routes/learn/learned-filter";
import { wordsInSentence } from "../src/routes/practice/practice-record";
import { percentOf } from "../src/routes/shared/progress-meter";

const DAY = 86_400_000;
const now = 100 * DAY;

describe("learned progress", () => {
  it("classifies items: never right = new, right once = learned, missed later or due = review", () => {
    const right = recordReview(null, true, now);
    const missedAfter = recordReview(right, false, now);
    const due = recordReview(null, true, now - 30 * DAY);
    const map = new Map<number, SrsProgress>([[1, right], [2, missedAfter], [3, recordReview(null, false, now)], [4, due]]);
    expect([1, 2, 3, 4, 5].map((id) => statusOf(map.get(id), now))).toEqual(["learned", "review", "new", "review", "new"]);
    const c = countBy([1, 2, 3, 4, 5], (id) => map.get(id), now);
    expect([c.all, c.new, c.learned, c.review]).toEqual([5, 2, 3, 2]);
    const items = [1, 2, 3, 4, 5].map((id) => ({ id }));
    expect(filterBy(items, "new", (id) => map.get(id), now).map((x) => x.id)).toEqual([3, 5]);
    expect(filterBy(items, "learned", (id) => map.get(id), now).map((x) => x.id)).toEqual([1, 2, 4]);
  });

  it("credits only the words inside a correctly translated sentence, longest first", () => {
    const vocab = [{ id: 1, zh: "中国" }, { id: 2, zh: "中" }, { id: 3, zh: "人" }, { id: 4, zh: "中国人" }, { id: 5, zh: "学生" }];
    expect(wordsInSentence("我是中国人。", vocab).sort()).toEqual([4]);
    expect(wordsInSentence("中国学生多，人也多。", vocab).sort()).toEqual([1, 3, 5]);
    expect(wordsInSentence("你好", vocab)).toEqual([]);
  });

  it("rounds the percentage down, with tenths under 10 %", () => {
    expect([percentOf(0, 0), percentOf(499, 500), percentOf(500, 500), percentOf(1, 3), percentOf(3, 500), percentOf(1, 5000)]).toEqual([0, 99, 100, 33, 0.6, 0]);
  });
});
