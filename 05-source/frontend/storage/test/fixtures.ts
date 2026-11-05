// @purpose Dữ liệu giả cho test storage: một lớp, một câu hỏi, sự kiện theo phiên (tên giả, TS-03).
// @standards CC-13, TS-03

/** Lớp hợp lệ với 3 học sinh, 2 tổ. */
export function sampleClass(id = "lop-3a", updatedAt = 1_700_000_000_000): Record<string, unknown> {
  return {
    id, name: "Lớp 3A", gradeBand: "g3-5", updatedAt,
    teams: [{ id: "t1", name: "Tổ Cam", colorToken: "team-1" }, { id: "t2", name: "Tổ Xanh", colorToken: "team-2" }],
    students: [
      { id: "s1", code: "HS001", fullName: "Nguyễn Thuỳ Ái Nhiên", displayName: "Nhiên", avatarId: "capy-1", teamId: "t1", birthYear: 2016 },
      { id: "s2", code: "HS002", fullName: "Trần Minh Khôi", displayName: "Khôi", avatarId: "capy-2", teamId: "t2" },
      { id: "s3", code: "HS003", fullName: "Lê Bảo Ngọc", displayName: "Ngọc", avatarId: "capy-3" },
    ],
  };
}

/** Câu hỏi trắc nghiệm hợp lệ. */
export function sampleQuestion(id = "q-1"): Record<string, unknown> {
  const text = (t: string) => ({ text: t, format: "plain" });
  return {
    id, subject: "math", gradeBand: "g3-5", difficulty: 2, bloom: "apply", source: "sample", kind: "mcq",
    prompt: text("2 + 3 = ?"), explanation: text("Hai cộng ba bằng năm."),
    options: [{ id: "a", text: text("4") }, { id: "b", text: text("5") }], correctOptionIds: ["b"],
  };
}

/** Sự kiện question.shown với seq/hlc cho trước. */
export function sampleEvent(seq: number, wallMs: number, sessionId = "phien-1", deviceId = "may-1"): Record<string, unknown> {
  return { deviceId, seq, hlc: { wallMs, counter: 0 }, sessionId, type: "question.shown", payload: { questionId: "q-1" } };
}
