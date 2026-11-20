/**
 * @file 05-source/backend/server/src/modules/admin/get-admin-feedback/service.ts
 * @purpose Chạy `get-admin-feedback`: 500 đánh giá mới nhất + thống kê sao (đếm, trung bình, theo số sao) và 500 lượt tặng bó cỏ đã nhận + tổng tiền
 * @exports run, ratingStats
 * @reuses core/db (readView, withAdminRequest)
 * @standards SQL-09, SEC-04
 * @change openspec/changes/add-launch-access
 */
import type { getAdminFeedbackContract } from "@classplay/schemas";
import { z } from "zod";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { readView } from "../../../core/db/read-view";
import { withAdminRequest, type Tx } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";

const STARS = 5;
const ROUND = 10;
const when = z.union([z.string(), z.date()]).transform((v) => new Date(v).toISOString());
const ratingRow = z.object({ stars: z.coerce.number().int(), comment: z.string(), context: z.string(), created_at: when, learner_name: z.string().nullable() });
const giftRow = z.object({ code: z.string(), amount_vnd: z.coerce.number().int(), paid_at: when, learner_name: z.string().nullable() });

/** Thống kê sao (thuần). */
export function ratingStats(stars: readonly number[]): { count: number; average: number; byStars: number[] } {
  const byStars = Array.from({ length: STARS }, (_, i) => stars.filter((s) => s === i + 1).length);
  const sum = stars.reduce((n, s) => n + s, 0);
  return { count: stars.length, average: stars.length ? Math.round((sum / stars.length) * ROUND) / ROUND : 0, byStars };
}

/** Đọc hai view (cùng một giao dịch quản trị). */
async function read(tx: Tx) {
  const ratings = await readView(tx, "select stars, comment, context, created_at, learner_name from report.app_ratings limit 500", [], ratingRow);
  const gifts = await readView(tx, "select code, amount_vnd, paid_at, learner_name from report.gifts limit 500", [], giftRow);
  return { ratings, gifts };
}

/** Chạy `get-admin-feedback`. */
export async function run(_input: RouteInput<typeof getAdminFeedbackContract>, deps: AppDeps, user: AuthUser) {
  const { ratings, gifts } = await withAdminRequest(deps.pool, user.id, read);
  return {
    ratings: ratings.map((r) => ({ stars: r.stars, comment: r.comment, context: r.context, createdAt: r.created_at, learner: r.learner_name })),
    stats: ratingStats(ratings.map((r) => r.stars)),
    gifts: gifts.map((g) => ({ code: g.code, amountVnd: g.amount_vnd, paidAt: g.paid_at, learner: g.learner_name })),
    giftTotalVnd: gifts.reduce((n, g) => n + g.amount_vnd, 0),
  };
}
