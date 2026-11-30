/**
 * @file 05-source/shared/schemas/src/zh/practice-settings.schema.ts
 * @purpose Hình dạng cài đặt Luyện dịch lưu cục bộ (preferences "practiceSettings"): từng trường có giá trị mặc định khi thiếu/hỏng (dữ liệu cũ hay bị sửa tay không làm hỏng trang), danh sách giới hạn thời gian
 * @exports practiceSettingsSchema, PracticeSettings, PRACTICE_TIME_LIMITS, practiceProgressSchema
 * @reuses zod, zh-pack.schema (ZH_LEVELS)
 * @standards (vite.config đưa tệp này vào chunk zone-practice — không vào JS của shell) SEC-12 (chỉ tuỳ chọn giao diện, không S1), TS-02, ADR-0015
 * @change openspec/changes/add-practice-translate
 */
import { z } from "zod";
import { ZH_LEVELS } from "./zh-pack.schema";

/** Giới hạn thời gian mỗi câu (giây; 0 = tắt) — chủ dự án 2026-11-30: bỏ 10–30 s, bắt đầu từ 45 s (đã có gợi ý từ khi chậm). */
export const PRACTICE_TIME_LIMITS = [0, 45, 60, 90] as const;

/** Cài đặt Luyện dịch (TAB 4 + số lần lặp lại + lựa chọn trên trang). */
export const practiceSettingsSchema = z.object({
  mode: z.enum(["type", "tiles", "speak"]).catch("type"),
  source: z.enum(["sentences", "examples"]).catch("sentences"),
  level: z.enum(ZH_LEVELS).catch("1"),
  timeLimit: z.union([z.literal(0), z.literal(45), z.literal(60), z.literal(90)]).catch(45), // cài đặt cũ 10/15/20/30 s → 45 s
  onTimeout: z.enum(["requeue", "warn"]).catch("requeue"),
  speakTiles: z.boolean().catch(true),
  keyboard: z.enum(["device", "web"]).catch("device"),
  tileLevel: z.enum(["phrase", "char"]).catch("phrase"),
  speakShowVi: z.boolean().catch(true),
  strictTone: z.boolean().catch(true),
  autoMic: z.boolean().catch(false),
  repeats: z.union([z.literal(1), z.literal(2), z.literal(3)]).catch(2),
});

/** Cài đặt đã kiểm. */
export type PracticeSettings = z.output<typeof practiceSettingsSchema>;

/** Tiến độ Luyện dịch (add-practice-progression): "nguồn:cấp" → vị trí câu kế tiếp trong danh sách dễ → khó. */
export const practiceProgressSchema = z.record(z.string().regex(/^(sentences|examples):[0-9-]{1,3}$/u), z.number().int().min(0).max(100_000));
