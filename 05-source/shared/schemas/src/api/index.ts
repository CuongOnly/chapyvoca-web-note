/**
 * @file 05-source/shared/schemas/src/api/index.ts
 * @purpose Barrel mọi hợp đồng HTTP (client và server dùng chung một nguồn)
 * @exports ApiContract, HttpMethod, ErrorKey, ERROR_KEYS, none, defineContract, every *Contract
 * @reuses api/contract, api/<feature>
 * @standards TS-07 (public surface only), CC-01
 * @change openspec/changes/server-core
 */
export { defineContract, ERROR_KEYS, eventPayloadSchema, none } from "./contract";
export type { ApiContract, ErrorKey, HttpMethod, RateGroup } from "./contract";
export * from "./admin";
export * from "./billing";
export * from "./classes";
export * from "./health";
export * from "./learner";
export * from "./public";
export * from "./remote";
export * from "./reports";
export * from "./sessions";
