/**
 * @file 05-source/frontend/app-classroom/src/routes/legal/legal-content.ts
 * @purpose Nội dung chuẩn hoá cho 2 trang pháp lý công khai của ChapyVoca (mô hình miễn phí không thu tiền giống sotaygiaothong.io.vn): Chính sách bảo vệ dữ liệu cá nhân (Luật 91/2025/QH15 & NĐ 356/2025/NĐ-CP) và Điều khoản sử dụng & Phạm vi cung cấp
 * @exports LegalDoc, LegalSection, LEGAL_DOCS
 * @reuses -
 * @standards CC-12, SEC-01, ADR-0012 (ChapyVoca)
 * @change openspec/changes/add-legal-pages
 */

/** Một mục trong văn bản pháp lý. */
export interface LegalSection {
  readonly heading: string;
  readonly paragraphs: readonly string[];
  readonly items?: readonly string[];
}

/** Một tài liệu pháp lý công khai. */
export interface LegalDoc {
  readonly kind: "privacy" | "terms";
  readonly title: string;
  readonly updated: string;
  readonly intro: string;
  readonly sections: readonly LegalSection[];
}

const UPDATED = "10/12/2026";

/** Nội dung 2 trang pháp lý công khai (mô hình miễn phí không đặt hàng / không thanh toán trực tuyến). */
export const LEGAL_DOCS: Readonly<Record<LegalDoc["kind"], LegalDoc>> = {
  privacy: {
    kind: "privacy",
    title: "Chính sách bảo vệ dữ liệu cá nhân",
    updated: UPDATED,
    intro: "Phiên bản 2026-12 · Áp dụng theo Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15 và Nghị định 356/2025/NĐ-CP cho cổng học tiếng Trung miễn phí ChapyVoca (chapyvoca.io.vn).",
    sections: [
      {
        heading: "1. Loại dữ liệu cá nhân được thu thập (nguyên tắc tối thiểu)",
        paragraphs: ["ChapyVoca chỉ thu thập dữ liệu tối thiểu khi bạn tự nguyện đăng nhập để đồng bộ tiến độ học tập:"],
        items: [
          "Khi bạn tự nguyện Đăng nhập bằng Google: hệ thống chỉ nhận và lưu địa chỉ email (dùng nội bộ để định danh, không hiển thị công khai), tên hiển thị và ảnh đại diện Google.",
          "Hồ sơ và tiến độ học tập: trình độ HSK mục tiêu, điểm kinh nghiệm (XP), chuỗi ngày học và từ vựng đã đánh dấu thuộc.",
          "Khi bạn tự nguyện gửi tin nhắn tại mục Hỏi đáp (/hoi-dap): nội dung câu hỏi để trợ lý hoặc quản trị viên hỗ trợ.",
          "Không lưu địa chỉ IP định danh người dùng trong nhật ký truy cập; không thu thập số CCCD, vị trí GPS, thông tin thẻ ngân hàng hay dữ liệu cá nhân nhạy cảm.",
          "Khi dùng luyện nói, giọng nói được trình duyệt gửi trực tiếp tới dịch vụ nhận dạng của hãng (Google/Microsoft/Apple); ChapyVoca không ghi âm hay lưu tệp giọng nói.",
        ],
      },
      {
        heading: "2. Mục đích xử lý & cơ chế đồng ý rõ ràng",
        paragraphs: ["Mọi hoạt động xử lý dữ liệu đều yêu cầu sự đồng ý tự nguyện, rõ ràng của người dùng (ô tích chọn mặc định bỏ trống, không ép buộc):"],
        items: [
          "Xác thực tài khoản, đồng bộ tiến độ học giữa các thiết bị và hiển thị bảng thi đua (chỉ dùng tên hiển thị).",
          "Hỗ trợ giải đáp thắc mắc và cải thiện nội dung bài học tiếng Trung.",
          "Tuyệt đối không bán, cho thuê hoặc chia sẻ dữ liệu cá nhân cho bên thứ ba phục vụ quảng cáo.",
        ],
      },
      {
        heading: "3. Thời gian lưu trữ & quyền của chủ thể dữ liệu",
        paragraphs: ["Dữ liệu tài khoản được lưu cho đến khi bạn yêu cầu xoá tài khoản."],
        items: [
          "Tự xem và tải dữ liệu ngay lập tức (0 giây chờ): sau khi đăng nhập, vào trang Cá nhân (/ca-nhan) → bấm \"Tải dữ liệu cá nhân (JSON)\" để nhận toàn bộ hồ sơ và thống kê học tập của mình.",
          "Chỉnh sửa hồ sơ trực tiếp tại trang Cá nhân (/ca-nhan) bất kỳ lúc nào.",
          "Với yêu cầu xoá vĩnh viễn tài khoản hoặc mọi yêu cầu khác gửi qua email đầu mối bên dưới, ChapyVoca cam kết phản hồi và xử lý trong tối đa 02 ngày làm việc.",
        ],
      },
      {
        heading: "4. Bảo mật, hạ tầng & xử lý sự cố dữ liệu",
        paragraphs: [
          "Toàn bộ kết nối truyền tải dữ liệu đều được mã hoá HTTPS (TLS) kèm phân quyền truy cập tối thiểu (RLS).",
          "Nếu người học dưới 16 tuổi, việc đăng nhập và sử dụng tài khoản cần có sự đồng ý của cha, mẹ hoặc người giám hộ hợp pháp.",
          "Trong trường hợp phát hiện sự cố lộ, lọt dữ liệu cá nhân (nếu có), ChapyVoca sẽ khắc phục ngay và thông báo tới người dùng bị ảnh hưởng cùng cơ quan chức năng có thẩm quyền (Bộ Công an) trong thời hạn tối đa 72 giờ.",
        ],
      },
    ],
  },
  terms: {
    kind: "terms",
    title: "Điều khoản sử dụng & Phạm vi cung cấp",
    updated: UPDATED,
    intro: "Cập nhật: 12/2026 · Áp dụng cho cổng thông tin và chia sẻ tài liệu tự học tiếng Trung miễn phí ChapyVoca (chapyvoca.io.vn).",
    sections: [
      {
        heading: "1. Tính chất website (miễn phí, không thu tiền)",
        paragraphs: [
          "Website chapyvoca.io.vn là cổng thông tin và tự học tiếng Trung miễn phí gồm từ vựng HSK, ngữ pháp, mẫu câu giao tiếp, luyện dịch, luyện nói và trò chơi ôn tập.",
          "Hiện tại website KHÔNG thực hiện chức năng đặt hàng hay thanh toán trực tuyến trên trang web. Mọi nhu cầu tư vấn mở rộng lộ trình học tập được tiếp nhận và hướng dẫn trực tiếp qua kênh Hỏi đáp (/hoi-dap) hoặc email quản trị.",
        ],
      },
      {
        heading: "2. Tài khoản, độ tuổi & quy tắc sử dụng",
        paragraphs: ["Người dùng tự chịu trách nhiệm bảo mật tài khoản Google dùng để đăng nhập."],
        items: [
          "Người dùng từ đủ 16 tuổi trở lên có thể tự đăng nhập sử dụng. Người học dưới 16 tuổi cần có sự đồng ý và giám sát của cha, mẹ hoặc người giám hộ.",
          "Không sử dụng công cụ tự động thu thập hàng loạt dữ liệu hoặc can thiệp vào hệ thống kỹ thuật của ChapyVoca.",
        ],
      },
      {
        heading: "3. Quyền sở hữu trí tuệ & miễn trừ nội dung",
        paragraphs: [
          "Giao diện, linh vật Chapy, mã nguồn và cấu trúc bài tập trên ChapyVoca được xây dựng phục vụ mục đích học tập cá nhân miễn phí; không sao chép thương mại hoá khi chưa có sự đồng ý.",
          "Nội dung từ vựng và ví dụ được biên soạn nhằm hỗ trợ ôn luyện thuận tiện; khi dự thi chứng chỉ HSK chính thức, người học cần tham khảo thêm quy chế của đơn vị tổ chức thi.",
        ],
      },
    ],
  },
};
