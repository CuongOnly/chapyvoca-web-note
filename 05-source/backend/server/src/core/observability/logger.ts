/**
 * @file 05-source/backend/server/src/core/observability/logger.ts
 * @purpose Cấu hình logger pino của Fastify: JSON có cấu trúc, che S1 (REDACT_PATHS), không log thân yêu cầu, bỏ query của /api/auth/* (mã OAuth ?code=&state=)
 * @exports loggerOptions, logUrl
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

/** URL để log: /api/auth/* bỏ phần query (mã + state của Google là bí mật một lần). */
export function logUrl(url: string): string {
  return url.toLowerCase().startsWith("/api/auth/") ? (url.split("?")[0] ?? "") : url;
}

/** Yêu cầu → đối tượng log tối thiểu (không header, không thân). */
function reqSerializer(req: { readonly method?: string; readonly url?: string; readonly id?: unknown }): Record<string, unknown> {
  return { method: req.method, url: logUrl(req.url ?? ""), id: req.id };
}

/** Tuỳ chọn logger cho Fastify (false = tắt, dùng trong test). */
export function loggerOptions(level: string | false): Exclude<FastifyServerOptions["logger"], undefined> {
  if (level === false) return false;
  return { level, redact: { paths: [...REDACT_PATHS], censor: CENSOR }, serializers: { err: errSerializer, req: reqSerializer } };
}
