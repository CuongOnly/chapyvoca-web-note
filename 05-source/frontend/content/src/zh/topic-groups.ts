/**
 * @file 05-source/frontend/content/src/zh/topic-groups.ts
 * @purpose Gom ~270 chủ đề mẫu câu gốc (SyncLearn) thành 8 nhóm chủ đề dễ chọn: luật từ khoá theo thứ tự ưu tiên (nhóm cụ thể trước, đời sống là lưới cuối); thuần, không DOM
 * @exports TOPIC_GROUPS, TopicGroupId, topicGroupOf, matchTopicGroup
 * @reuses -
 * @standards CC-01 (một trách nhiệm), TS-02 (đọc-chỉ), UX (≤ 8 lựa chọn mỗi bước)
 * @change openspec/changes/add-hsk-topic-groups
 */

/** Mã nhóm chủ đề (thứ tự hiển thị). */
export type TopicGroupId = "giao-tiep" | "doi-song" | "an-uong" | "di-lai" | "hoc-tap" | "kinh-doanh" | "khoa-hoc" | "van-hoa";

/** Nhóm theo thứ tự hiển thị + biểu tượng. */
export const TOPIC_GROUPS: readonly { readonly id: TopicGroupId; readonly icon: string }[] = [
  { id: "giao-tiep", icon: "💬" }, { id: "doi-song", icon: "🏠" }, { id: "an-uong", icon: "🍜" }, { id: "di-lai", icon: "✈️" },
  { id: "hoc-tap", icon: "💼" }, { id: "kinh-doanh", icon: "📈" }, { id: "khoa-hoc", icon: "🔬" }, { id: "van-hoa", icon: "🏮" },
];

/** Luật theo thứ tự ưu tiên: khớp từ khoá đầu tiên thắng (chuỗi thường, giữ dấu — "truyền thông" ≠ "truyền thống"). */
const RULES: readonly (readonly [TopicGroupId, readonly string[]])[] = [
  ["an-uong", ["ăn uống", "ẩm thực", "món ăn", "nấu nướng", "thực phẩm", "trà", "cà phê", "mua sắm", "chi tiêu", "tiền bạc", "giao dịch hàng ngày"]],
  ["di-lai", ["đi lại", "du lịch", "phương tiện", "di chuyển", "sân bay", "khách sạn", "tàu", "thuê xe", "vé", "hỏi đường", "vị trí", "phương hướng", "tham quan", "hải quan", "kỳ nghỉ"]],
  ["kinh-doanh", ["kinh tế", "thương mại", "đàm phán", "tài chính", "ngân hàng", "đầu tư", "thị trường", "chuỗi cung ứng", "doanh nghiệp", "khách hàng", "đối tác", "bảo hiểm", "lãnh đạo", "kinh doanh", "tiếp thị", "lao động"]],
  ["hoc-tap", ["học tập", "lớp học", "trường học", "ôn thi", "giáo dục", "học thuật", "công việc", "văn phòng", "công sở", "phỏng vấn", "họp hành", "báo cáo", "làm việc", "email", "kế hoạch", "quản lý thời gian", "dự án", "sự nghiệp", "kỹ năng", "ngoại ngữ", "chinh phục", "mục tiêu"]],
  ["giao-tiep", ["chào hỏi", "giới thiệu", "cảm ơn", "xin lỗi", "khen ngợi", "lời chúc", "giao tiếp", "giao lưu", "giao thiệp", "hẹn hò", "quan điểm", "số đếm", "điện thoại", "gia đình", "bạn bè", "tình bạn", "tình yêu", "tình thân", "quan hệ", "tranh luận"]],
  ["khoa-hoc", ["khoa học", "công nghệ", "trí tuệ nhân tạo", "ai &", "internet", "dữ liệu", "mạng", "viễn thông", "vũ trụ", "năng lượng mới", "năng lượng tái", "hạt nhân", "môi trường", "sinh thái", "xã hội", "pháp luật", "pháp lý", "đô thị", "truyền thông", "ngoại giao", "vật liệu", "nông nghiệp", "khoáng sản", "nguồn nước", "sản xuất", "văn minh", "sáng tạo", "quản trị công", "bình đẳng"]],
  ["van-hoa", ["thành ngữ", "điển", "văn hóa", "văn học", "thi ca", "nghệ thuật", "di sản", "triết", "thư pháp", "hán tự", "lịch sử", "khảo cổ", "kiến trúc", "tu thân", "tu dưỡng", "thiền", "nhân sinh", "lẽ sống", "ý nghĩa", "trí tuệ", "động lực", "khát vọng", "ước mơ", "tự tin", "ý chí", "lời khuyên", "tâm thái", "đạo đức", "tâm hồn", "đại đạo", "tự lập", "kỷ luật", "thành công", "vươn tới", "năng lượng tích cực"]],
  ["doi-song", ["sinh hoạt", "thói quen", "nhà", "dịch vụ", "tiện ích", "bưu điện", "cắt tóc", "sức khỏe", "y học", "thể chất", "thể thao", "vận động", "thời tiết", "thiên nhiên", "cảm xúc", "tâm lý", "sở thích", "giải trí", "đọc sách", "âm nhạc", "đời sống", "hạnh phúc", "thời gian", "bảo vệ", "cuộc sống"]],
];

/** Nhóm khớp luật của một chủ đề gốc, hoặc null nếu không luật nào khớp (test bắt buộc mọi chủ đề thật đều khớp). */
export function matchTopicGroup(topic: string): TopicGroupId | null {
  const s = topic.normalize("NFC").toLowerCase();
  return RULES.find(([, words]) => words.some((w) => s.includes(w)))?.[0] ?? null;
}

const cache = new Map<string, TopicGroupId>();

/** Nhóm của một chủ đề gốc (không khớp → Đời sống); nhớ theo chủ đề — ~270 chủ đề khác nhau cho 6.500 câu. */
export function topicGroupOf(topic: string): TopicGroupId {
  const hit = cache.get(topic);
  if (hit) return hit;
  const g = matchTopicGroup(topic) ?? "doi-song";
  cache.set(topic, g);
  return g;
}
