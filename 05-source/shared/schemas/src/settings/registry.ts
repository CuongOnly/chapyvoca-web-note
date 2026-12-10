/**
 * @file 05-source/shared/schemas/src/settings/registry.ts
 * @purpose Bộ đăng ký cài đặt toàn trang (ADR-0013): mỗi cài đặt = khoá, nhóm, khoá nhãn i18n, schema Zod, mặc định; giới hạn nhập không vượt trần cứng trong code
 * @exports SETTING_GROUPS, SettingGroup, SettingDef, SETTINGS, HARD_LIMITS, settingDef, parseSettingValue, resolveSettings, SiteSettings
 * @reuses zod, result
 * @standards TS-03 (mọi giá trị qua Zod), SEC-24, ADR-0013 §1, §7 (không cài đặt bảo mật)
 * @change openspec/changes/add-admin-console
 */
import { z } from "zod";
import { err, ok, type Result } from "../result";

/** Nhóm cài đặt (owner chọn). */
export const SETTING_GROUPS = ["look", "mascot", "seo", "games", "content", "billing", "learning", "legal", "limits"] as const;
/** Một nhóm. */
export type SettingGroup = (typeof SETTING_GROUPS)[number];

/** Định nghĩa một cài đặt. */
export interface SettingDef {
  readonly key: string;
  readonly group: SettingGroup;
  readonly labelKey: string;
  readonly schema: z.ZodType;
  readonly defaultValue: unknown;
}

/** Trần cứng trong code — quản trị chỉ đặt thấp hơn (khớp content/pipeline/limits). */
export const HARD_LIMITS = { importMaxRows: 2000, importMaxBytes: 2_000_000, thinkSecondsMax: 120, textMax: 300 } as const;

const def = (key: string, group: SettingGroup, schema: z.ZodType, defaultValue: unknown): SettingDef =>
  ({ key, group, labelKey: "admin.setting." + key, schema, defaultValue });

/** Mọi cài đặt (thêm cài đặt mới = thêm một dòng ở đây). */
export const SETTINGS: readonly SettingDef[] = [
  def("look.defaultLocale", "look", z.enum(["vi", "en"]), "vi"),
  def("look.englishEnabled", "look", z.boolean(), true),
  def("look.defaultTheme", "look", z.enum(["preschool", "g1-2", "g3-5", "g6-9", "g10-11"]), "g3-5"),
  def("look.effects", "look", z.enum(["full", "light", "off"]), "full"),
  def("look.quietByDefault", "look", z.boolean(), false),
  def("mascot.enabled", "mascot", z.boolean(), true), // linh vật Chapy trên trang công khai (add-mascot-studio)
  def("mascot.roam", "mascot", z.boolean(), true),
  def("mascot.size", "mascot", z.enum(["small", "medium", "large"]), "medium"),
  def("mascot.mobile", "mascot", z.enum(["hidden", "tiny", "small"]), "small"),
  def("mascot.speed", "mascot", z.enum(["slow", "normal", "fast"]), "normal"),
  def("mascot.palette", "mascot", z.enum(["original", "milktea", "sakura", "mocha"]), "original"),
  def("mascot.ground", "mascot", z.boolean(), true),
  def("mascot.auto", "mascot", z.boolean(), true),
  def("mascot.actionSeconds", "mascot", z.number().int().min(4).max(60), 10),
  def("mascot.idleSeconds", "mascot", z.number().int().min(15).max(600), 60),
  def("mascot.greeting", "mascot", z.string().trim().max(120), ""),
  def("seo.siteName", "seo", z.string().trim().min(1).max(60).refine((v) => !/[<>]/u.test(v), "no_markup"), "ChapyVoca"), // SEO (add-seo-admin); chuỗi trống = mặc định trong code
  def("seo.titleTemplate", "seo", z.string().trim().max(120).refine((v) => v === "" || v.includes("{page}"), "needs_page"), "{page} | {site}"),
  def("seo.description", "seo", z.string().trim().max(HARD_LIMITS.textMax).refine((v) => !/[<>]/u.test(v), "no_markup"), ""),
  def("seo.keywords", "seo", z.string().trim().max(HARD_LIMITS.textMax).refine((v) => !/[<>]/u.test(v), "no_markup"), ""),
  def("seo.ogImage", "seo", z.string().trim().max(300).refine((v) => v === "" || /^(\/[\w./-]+|https:\/\/[\w.-]+\/[\w./%-]*)$/u.test(v), "bad_url"), ""),
  def("seo.googleVerification", "seo", z.string().trim().max(100).regex(/^[\w-]*$/u), ""),
  def("seo.bingVerification", "seo", z.string().trim().max(100).regex(/^[\w-]*$/u), ""),
  def("seo.page.home.title", "seo", z.string().trim().max(HARD_LIMITS.textMax).refine((v) => !/[<>]/u.test(v), "no_markup"), ""),
  def("seo.page.home.description", "seo", z.string().trim().max(HARD_LIMITS.textMax).refine((v) => !/[<>]/u.test(v), "no_markup"), ""),
  def("seo.page.learn.title", "seo", z.string().trim().max(HARD_LIMITS.textMax).refine((v) => !/[<>]/u.test(v), "no_markup"), ""),
  def("seo.page.learn.description", "seo", z.string().trim().max(HARD_LIMITS.textMax).refine((v) => !/[<>]/u.test(v), "no_markup"), ""),
  def("seo.page.vocab.title", "seo", z.string().trim().max(HARD_LIMITS.textMax).refine((v) => !/[<>]/u.test(v), "no_markup"), ""),
  def("seo.page.vocab.description", "seo", z.string().trim().max(HARD_LIMITS.textMax).refine((v) => !/[<>]/u.test(v), "no_markup"), ""),
  def("seo.page.arcade.title", "seo", z.string().trim().max(HARD_LIMITS.textMax).refine((v) => !/[<>]/u.test(v), "no_markup"), ""),
  def("seo.page.arcade.description", "seo", z.string().trim().max(HARD_LIMITS.textMax).refine((v) => !/[<>]/u.test(v), "no_markup"), ""),
  def("seo.page.translate.title", "seo", z.string().trim().max(HARD_LIMITS.textMax).refine((v) => !/[<>]/u.test(v), "no_markup"), ""),
  def("seo.page.translate.description", "seo", z.string().trim().max(HARD_LIMITS.textMax).refine((v) => !/[<>]/u.test(v), "no_markup"), ""),
  def("seo.page.league.title", "seo", z.string().trim().max(HARD_LIMITS.textMax).refine((v) => !/[<>]/u.test(v), "no_markup"), ""),
  def("seo.page.league.description", "seo", z.string().trim().max(HARD_LIMITS.textMax).refine((v) => !/[<>]/u.test(v), "no_markup"), ""),
  def("seo.page.checkout.title", "seo", z.string().trim().max(HARD_LIMITS.textMax).refine((v) => !/[<>]/u.test(v), "no_markup"), ""),
  def("seo.page.checkout.description", "seo", z.string().trim().max(HARD_LIMITS.textMax).refine((v) => !/[<>]/u.test(v), "no_markup"), ""),
  def("games.magicWheel.enabled", "games", z.boolean(), true),
  def("games.radarSpotlight.enabled", "games", z.boolean(), true),
  def("games.thinkSeconds", "games", z.number().int().min(0).max(HARD_LIMITS.thinkSecondsMax), 10),
  def("content.maintenanceBanner", "content", z.string().trim().max(HARD_LIMITS.textMax), ""),
  def("content.supportContact", "content", z.string().trim().max(HARD_LIMITS.textMax), ""),
  def("content.practiceOrder", "content", z.enum(["progressive", "random"]), "progressive"), // Luyện dịch: dễ → khó theo tiến độ, hoặc ngẫu nhiên
  def("content.practiceSessionSize", "content", z.number().int().min(5).max(30), 10),
  def("content.practiceMaxChars", "content", z.number().int().min(10).max(80), 60), // câu dài hơn không đưa vào luyện tập
  // Chế độ miễn phí không thu tiền (owner 2026-12-10, giống sotaygiaothong.io.vn): mặc định không bán gói, không hiện QR ủng hộ, mở học tự do
  def("billing.saleMode", "billing", z.enum(["scheduled", "free", "open"]), "free"),
  def("billing.saleOpensAt", "billing", z.string().regex(/^\d{4}-\d{2}-\d{2}$/u), "2026-12-19"),
  def("billing.donate", "billing", z.boolean(), false),
  def("learning.unlockMode", "learning", z.enum(["progressive_or_paid", "level_percent", "free"]), "free"),
  def("learning.unlockPercent", "learning", z.number().int().min(0).max(100), 100),
  def("learning.requireLevelOnSignup", "learning", z.boolean(), true),
  def("learning.ratingPrompt", "learning", z.boolean(), true),
  // Pháp lý & TMĐT (add-legal-pages — Luật TMĐT 2025 / NĐ 248/2026 & Luật BVDLCN 91/2025): thông tin chủ sở hữu hiển thị ở chân trang và 3 trang chính sách
  def("legal.ownerName", "legal", z.string().trim().max(HARD_LIMITS.textMax).refine((v) => !/[<>]/u.test(v), "no_markup"), ""),
  def("legal.taxId", "legal", z.string().trim().max(60).refine((v) => !/[<>]/u.test(v), "no_markup"), ""),
  def("legal.address", "legal", z.string().trim().max(HARD_LIMITS.textMax).refine((v) => !/[<>]/u.test(v), "no_markup"), ""),
  def("legal.phone", "legal", z.string().trim().max(40).refine((v) => !/[<>]/u.test(v), "no_markup"), ""),
  def("legal.email", "legal", z.string().trim().max(120).refine((v) => !/[<>]/u.test(v), "no_markup"), "gaoden1411@gmail.com"),
  def("legal.ecBadgeUrl", "legal", z.string().trim().max(HARD_LIMITS.textMax).refine((v) => v === "" || /^https:\/\/[^\s<>]+$/u.test(v), "invalid_url"), ""),
  def("limits.importMaxRows", "limits", z.number().int().min(1).max(HARD_LIMITS.importMaxRows), HARD_LIMITS.importMaxRows),
  def("limits.importMaxBytes", "limits", z.number().int().min(1024).max(HARD_LIMITS.importMaxBytes), HARD_LIMITS.importMaxBytes),
];

const BY_KEY: ReadonlyMap<string, SettingDef> = new Map(SETTINGS.map((s) => [s.key, s]));

/** Định nghĩa theo khoá (undefined = khoá lạ). */
export function settingDef(key: string): SettingDef | undefined {
  return BY_KEY.get(key);
}

/** Kiểm một giá trị cho một khoá. */
export function parseSettingValue(key: string, value: unknown): Result<unknown, "unknown_setting" | "invalid_value"> {
  const d = BY_KEY.get(key);
  if (!d) return err("unknown_setting");
  const r = d.schema.safeParse(value);
  return r.success ? ok(r.data) : err("invalid_value");
}

/** Cài đặt đã áp dụng: khoá → giá trị. */
export type SiteSettings = Readonly<Record<string, unknown>>;

/** Gộp các dòng đã lưu với mặc định; dòng lạ hoặc sai bị bỏ qua (dùng mặc định). */
export function resolveSettings(stored: Readonly<Record<string, unknown>>): SiteSettings {
  return Object.fromEntries(SETTINGS.map((d) => {
    const r = d.schema.safeParse(stored[d.key]);
    return [d.key, d.key in stored && r.success ? r.data : d.defaultValue];
  }));
}
