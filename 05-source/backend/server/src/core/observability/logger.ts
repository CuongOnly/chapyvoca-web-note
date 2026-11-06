/**
 * @file 05-source/backend/server/src/core/observability/logger.ts
 * @purpose Cấu hình logger pino của Fastify: JSON có cấu trúc, che S1 (REDACT_PATHS), không log thân yêu cầu
 * @exports loggerOptions
 * @reuses core/observability/redact
 * @standards SEC-23, CC-11
 * @change openspec/changes/server-core
 */
import type { FastifyError, FastifyServerOptions } from "fastify";
import { CENSOR, REDACT_PATHS, redact } from "./redact";

/** Lỗi → đối tượng log đã che S1 ở mọi độ sâu. */
function errSerializer(e: FastifyError): { [key: string]: unknown; type: string; message: string; stack: string } {
  const rest = redact(Object.fromEntries(Object.entries(e)));
  return { ...(typeof rest === "object" && rest !== null ? rest : {}), type: e.name, message: e.message, stack: e.stack ?? "" };
}

/** Tuỳ chọn logger cho Fastify (false = tắt, dùng trong test). */
export function loggerOptions(level: string | false): Exclude<FastifyServerOptions["logger"], undefined> {
  if (level === false) return false;
  return { level, redact: { paths: [...REDACT_PATHS], censor: CENSOR }, serializers: { err: errSerializer } };
}
