/**
 * @file 05-source/frontend/api-client/src/index.ts
 * @purpose Barrel của api-client: request theo hợp đồng, Result/ApiError, khoá lỗi hiển thị, đăng nhập, lời gọi admin + công khai (lời gọi lớp học/đồng bộ đến ở sync-v1)
 * @exports request, buildUrl, RequestInput, RequestOptions, ApiError, ApiResult, toUserMessageKey, auth/*, admin/*, public/*
 * @reuses http/*, endpoints/*
 * @standards TS-07 (public surface only), CC-01
 * @change openspec/changes/add-admin-console
 */
export * from "./endpoints/admin";
export * from "./endpoints/auth";
export * from "./endpoints/public";
export { toUserMessageKey } from "./http/error-map";
export { buildUrl, request, type RequestInput, type RequestOptions } from "./http/request";
export type { ApiError, ApiResult } from "./http/result";
