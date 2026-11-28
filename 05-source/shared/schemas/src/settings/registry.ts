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
export const SETTING_GROUPS = ["look", "mascot", "seo", "games", "content", "billing", "learning", "limits"] as const;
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
  // Bán gói (add-launch-access, owner 2026-11-19): hẹn ngày mở bán (mặc định 30 ngày sau phát hành) / miễn phí không bán / mở bán ngay; chưa bán → mọi người học HSK 3+ miễn phí
  def("billing.saleMode", "billing", z.enum(["scheduled", "free", "open"]), "open"), // chủ dự án 2026-11-28: mở bán gói ngay (nút Mở full 100% hiện ở mọi chỗ khoá); quản trị vẫn đổi được
  def("billing.saleOpensAt", "billing", z.string().regex(/^\d{4}-\d{2}-\d{2}$/u), "2026-12-19"),
  def("billing.donate", "billing", z.boolean(), true), // nút "Tặng Chapy bó cỏ" ở chân trang khi chưa bán gói
  // Học tập: chế độ mở khóa (mặc định: học hết % bài/cấp trước HOẶC mua gói mở full 100%), % hoàn thành cấp/chủ đề trước (0 = tắt), bắt buộc chọn trình độ khi đăng ký, hộp đánh giá 5 sao
  def("learning.unlockMode", "learning", z.enum(["progressive_or_paid", "level_percent", "free"]), "progressive_or_paid"),
  def("learning.unlockPercent", "learning", z.number().int().min(0).max(100), 100),
  def("learning.requireLevelOnSignup", "learning", z.boolean(), true),
  def("learning.ratingPrompt", "learning", z.boolean(), true),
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
