/**
 * @file 05-source/backend/server/src/core/app/register-modules.ts
 * @purpose Đăng ký route của mọi module tính năng từ MỘT danh sách
 * @exports MODULES, registerModules
 * @reuses modules/*, core/http/route-from-contract
 * @standards CC-01, CC-12
 * @change openspec/changes/server-core
 */
import type { FastifyInstance } from "fastify";
import { routeFromContract, type RouteDef } from "../http/route-from-contract";
import { adminModule } from "../../modules/admin";
import { billingModule } from "../../modules/billing";
import { learnerModule } from "../../modules/learner";
import { classesModule } from "../../modules/classes";
import { healthModule } from "../../modules/health";
import { publicModule } from "../../modules/public";
import { remoteModule } from "../../modules/remote";
import { reportsModule } from "../../modules/reports";
import { sessionsModule } from "../../modules/sessions";
import type { AppDeps } from "./app-deps";

/** Mọi route của server. */
export const MODULES: readonly (readonly RouteDef[])[] = [healthModule, publicModule, classesModule, sessionsModule, reportsModule, adminModule, remoteModule, learnerModule, billingModule];

/** Đăng ký tất cả. */
export function registerModules(app: FastifyInstance, deps: AppDeps): void {
  for (const m of MODULES) for (const r of m) routeFromContract(app, deps, r);
}
