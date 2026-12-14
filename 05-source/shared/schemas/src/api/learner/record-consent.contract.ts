/**
 * @file 05-source/shared/schemas/src/api/learner/record-consent.contract.ts
 * @purpose Hợp đồng `record-consent`: lưu bằng chứng đồng ý xử lý dữ liệu cá nhân (mục đích + phiên bản chính sách) theo Luật BVDLCN 91/2025/QH15
 * @exports recordConsentContract, CONSENT_PURPOSES
 * @reuses api/contract
 * @standards SEC-04, SEC-07 (.strict())
 * @change openspec/changes/add-learner-privacy-rights
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** Các mục đích đồng ý tách riêng. */
export const CONSENT_PURPOSES = ["account", "support"] as const;

/** POST /api/learner/consent. */
export const recordConsentContract = defineContract({
  action: "record-consent", method: "POST", path: "/api/learner/consent", auth: "learner", status: 200,
  params: none, query: none,
  body: z.object({ purpose: z.enum(CONSENT_PURPOSES), policyVersion: z.string().trim().min(1).max(32) }).strict(),
  response: z.object({ ok: z.literal(true) }).strict(),
});
