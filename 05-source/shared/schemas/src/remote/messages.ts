/**
 * @file 05-source/shared/schemas/src/remote/messages.ts
 * @purpose Tin nhắn điện thoại ↔ máy chiếu (phone-remote): lệnh từ điện thoại (Next/Back/chấm/xung phong/yên tĩnh) và trạng thái tiết từ máy chiếu (chỉ tên gọi, không S1) — kiểm Zod ở cả server và client
 * @exports RemoteCommand, remoteCommandSchema, RemoteState, remoteStateSchema, REMOTE_CODE
 * @reuses zod, ids
 * @standards SEC-01/SEC-03 (chỉ StudentPublic: tên gọi), TS-03, ADR-0004 (S2 nội bộ)
 * @change openspec/changes/phone-remote
 */
import { z } from "zod";
import { idTextSchema } from "../ids";

/** Mã ghép 6 chữ số. */
export const REMOTE_CODE = /^[0-9]{6}$/;

/** Lệnh từ điện thoại. */
export const remoteCommandSchema = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("next") }),
  z.strictObject({ type: z.literal("back") }),
  z.strictObject({ type: z.literal("correct") }),
  z.strictObject({ type: z.literal("thanks") }),
  z.strictObject({ type: z.literal("volunteer"), studentId: idTextSchema }),
  z.strictObject({ type: z.literal("quiet"), on: z.boolean() }),
]);
/** Một lệnh. */
export type RemoteCommand = z.output<typeof remoteCommandSchema>;

const name = z.string().min(1).max(60);

/** Trạng thái tiết gửi xuống điện thoại. */
export const remoteStateSchema = z.strictObject({
  phase: z.enum(["idle", "revealing", "judging"]),
  student: z.strictObject({ name }).nullable(),
  volunteers: z.array(z.strictObject({ id: idTextSchema, name })).max(6),
  teams: z.array(z.strictObject({ name, points: z.number().int().min(0) })).max(8),
  quiet: z.boolean(),
  game: name.nullable(),
});
/** Trạng thái. */
export type RemoteState = z.output<typeof remoteStateSchema>;
