/**
 * @file 05-source/frontend/app-classroom/src/routes/checkout/gift-model.ts
 * @purpose Logic dùng chung của "Tặng Chapy bó cỏ" (trang /tang-co + thẻ QR ở chân trang): MỘT lượt tặng cho mỗi trình duyệt — dùng lại mã CG… đã lưu khi máy chủ báo còn chờ (không tạo bản ghi mới mỗi lần tải trang), đã nhận/không còn → tạo lượt mới; hỏi máy chủ mỗi vài giây tới khi tiền về (tab ẩn thì thôi), tiền về → xoá mã đã lưu để lần sau tặng tiếp
 * @exports useGift, useReceived, GiftLoad, GIFT_KEY, readStored
 * @reuses app/api-zone (createGift, getGift — nạp lười), checkout-model (POLL_MS), @classplay/schemas (createGiftContract — kiểm dữ liệu lưu), @classplay/storage (kho tuỳ chọn)
 * @standards ADR-0019 (máy chủ khớp tiền), SEC-24 (dữ liệu lưu là DATA — kiểm hình dạng), PERFORMANCE (không ghi DB mỗi lượt xem)
 * @change openspec/changes/add-launch-access
 */
import { createGiftContract, type Gift } from "@classplay/schemas";
import { createDexiePreferenceStore, type PreferenceStore } from "@classplay/storage";
import { useEffect, useState } from "react";
import { POLL_MS } from "./checkout-model";

const api = () => import("../../app/api-zone");
/** Khoá lưu lượt tặng đang chờ (kho tuỳ chọn — chỉ tiện lợi, mất cũng không sao). */
export const GIFT_KEY = "pendingGift";
const AUTO_RETRIES = 3;
const RETRY_MS = 3000;

/** Máy chủ chưa bật nhận cỏ (chưa cấu hình tài khoản nhận tiền) → 503: không thử lại, báo "sắp mở". */
const HTTP_UNAVAILABLE = 503;

/** Trạng thái tải lượt tặng (`off` = máy chủ chưa mở nhận cỏ — không thử lại). */
export type GiftLoad = { readonly kind: "loading" } | { readonly kind: "error" } | { readonly kind: "off" } | { readonly kind: "ready"; readonly gift: Gift };

/** Lượt tặng đã lưu (hỏng / lạ / bị sửa tay → null): đúng hình dạng phản hồi create-gift + ảnh QR phải là https. */
export function readStored(raw: string | null): Gift | null {
  try {
    const parsed = createGiftContract.response.safeParse(raw ? JSON.parse(raw) : null);
    return parsed.success && parsed.data.qrUrl.startsWith("https://") ? parsed.data : null;
  } catch {
    return null;
  }
}

let prefs: PreferenceStore | null = null;
const box = (): PreferenceStore => { prefs ??= createDexiePreferenceStore(); return prefs; };
const store = { // kho tuỳ chọn của app (IndexedDB); bị chặn (chế độ riêng tư) → coi như chưa lưu
  get: async (): Promise<Gift | null> => { const raw: unknown = await box().get(GIFT_KEY).catch(() => null); return readStored(typeof raw === "string" ? raw : null); },
  set: (g: Gift | null): void => { void (g ? box().set(GIFT_KEY, JSON.stringify(g)) : box().set(GIFT_KEY, "")).catch(() => undefined); },
};

/** Lượt tặng đã lưu còn chờ không (hỏi máy chủ). */
async function stillPending(g: Gift): Promise<boolean> {
  const r = await api().then((m) => m.getGift({ params: { code: g.code } })).catch(() => null);
  return r?.ok === true && r.value.status === "pending";
}

/** Lấy lượt tặng đang chờ hoặc tạo mới (thẻ chân trang chỉ được gắn khi sắp cuộn tới). */
export function useGift(): readonly [GiftLoad, () => void] {
  const [load, setLoad] = useState<GiftLoad>({ kind: "loading" });
  const [tries, setTries] = useState(0);
  useEffect(() => {
    let live = true;
    const run = async (): Promise<GiftLoad> => {
      const saved = await store.get();
      if (saved && await stillPending(saved)) return { kind: "ready", gift: saved };
      const r = await api().then((m) => m.createGift()).catch(() => null);
      if (!r?.ok) return r?.error.status === HTTP_UNAVAILABLE ? { kind: "off" } : { kind: "error" };
      store.set(r.value);
      return { kind: "ready", gift: r.value };
    };
    let again: ReturnType<typeof setTimeout> | undefined;
    void run().then((next) => {
      if (!live) return;
      setLoad(next);
      if (next.kind === "error" && tries < AUTO_RETRIES) again = setTimeout(() => { setTries((n) => n + 1); }, RETRY_MS * (tries + 1) ** 2); // máy chủ bận / quá tần suất → tự thử lại (3 s, 12 s, 27 s)
    });
    return () => { live = false; if (again) clearTimeout(again); };
  }, [tries]);
  return [load, () => { setLoad({ kind: "loading" }); setTries((n) => n + 1); }];
}

/** Hỏi máy chủ tới khi nhận được tiền; trả số tiền (null = chưa). */
export function useReceived(code: string | null): number | null {
  const [amount, setAmount] = useState<number | null>(null);
  useEffect(() => {
    if (!code || amount !== null) return undefined;
    const stop = new AbortController();
    const check = (): void => {
      if (document.hidden) return;
      void api().then((m) => m.getGift({ params: { code } }, { signal: stop.signal })).then((r) => {
        if (stop.signal.aborted || !r.ok || r.value.status !== "paid") return;
        store.set(null); // lần sau tặng tiếp bằng mã mới
        setAmount(r.value.amountVnd ?? 0);
      }, () => undefined);
    };
    const id = setInterval(check, POLL_MS);
    document.addEventListener("visibilitychange", check);
    return () => { stop.abort(); clearInterval(id); document.removeEventListener("visibilitychange", check); };
  }, [code, amount]);
  return amount;
}
