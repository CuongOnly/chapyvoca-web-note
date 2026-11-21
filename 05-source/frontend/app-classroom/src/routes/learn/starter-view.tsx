/**
 * @file 05-source/frontend/app-classroom/src/routes/learn/starter-view.tsx
 * @purpose Phần Mở đầu nằm trước HSK 1 (/hoc/mo-dau): 3 thẻ con — Pinyin & Thanh điệu (21 thanh mẫu, 36 vận mẫu, 5 thanh, 3 biến điệu), 50 Bộ thủ cơ bản (có lọc nhanh), Nét & 7 quy tắc thuận bút; tải lười từ /packs/zh/starter.json và kiểm Zod; chữ giao diện qua i18n (vi/en); tab đúng chuẩn ARIA (mũi tên trái/phải, Home/End)
 * @exports StarterView
 * @reuses @classplay/schemas (zhStarterPackSchema, ZhStarterPack), learn-bits (SpeakBtn), site/site-link, shared/zone-t (useZoneT), i18n/starter-*.json
 * @standards SEC-24 (kiểm Zod), UX, MOB, WCAG (tablist/tabpanel, aria-live khi lọc), rule 7 (lang="zh"), CC-01
 * @change openspec/changes/add-zh-starter-module
 */
import { parseWith, zhStarterPackSchema, type ZhStarterPack, type ZhStarterPhoneme, type ZhStarterRadical } from "@classplay/schemas";
import { useDeferredValue, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useZoneT } from "../shared/zone-t";
import { SiteLink } from "../site/site-link";
import en from "./i18n/starter-en.json";
import vi from "./i18n/starter-vi.json";
import { SpeakBtn } from "./learn-bits";

const CATALOG = { vi, en }; // chữ của phần Mở đầu đi cùng chunk khu học (không cộng vào JS khung)

const TABS = ["pinyin", "radicals", "strokes"] as const;
type StarterTab = (typeof TABS)[number];
type T = ReturnType<typeof useZoneT>;

/** Một ví dụ: chữ Hán + pinyin + nghĩa. */
function Example({ zh, py, vi }: { readonly zh: string; readonly py?: string; readonly vi?: string }): ReactNode {
  return <p className="st-ex"><span lang="zh" className="st-ex__zh">{zh}</span>{py && <> <span className="hm-pinyin">{py}</span></>}{vi && <> — {vi}</>}</p>;
}

/** Lưới thanh mẫu hoặc vận mẫu. */
function PhonemeGrid({ title, list }: { readonly title: string; readonly list: readonly ZhStarterPhoneme[] }): ReactNode {
  return (
    <div className="st-block">
      <h2 className="st-h2">{title}</h2>
      <ul className="st-grid">
        {list.map((p) => (
          <li key={p.symbol} className="st-card">
            <div className="st-card__top"><strong className="st-sym">{p.symbol}</strong><span className="st-tag">{p.group}</span><SpeakBtn text={p.exampleZh} /></div>
            <p className="st-tip">{p.tip}</p>
            <Example zh={p.exampleZh} py={p.examplePy} vi={p.exampleVi} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Thẻ Pinyin, Thanh điệu & Biến điệu. */
function PinyinSection({ pack, t }: { readonly pack: ZhStarterPack; readonly t: T }): ReactNode {
  return (
    <div className="st-stack" data-testid="starter-pinyin">
      <div className="st-block">
        <h2 className="st-h2">{t("starter.tones")}</h2>
        <ul className="st-grid">
          {pack.tones.map((tn) => (
            <li key={tn.num} className="st-card">
              <div className="st-card__top"><strong className="st-sym">{tn.mark || "·"}</strong><span className="st-tag">{tn.name}</span><SpeakBtn text={tn.exampleZh} /></div>
              <p className="st-pitch">{tn.pitch}</p>
              <p className="st-tip">{tn.tip}</p>
              <Example zh={tn.exampleZh} py={tn.examplePy} vi={tn.exampleVi} />
            </li>
          ))}
        </ul>
      </div>
      <div className="st-block">
        <h2 className="st-h2">{t("starter.sandhi")}</h2>
        <ul className="st-list">
          {pack.sandhi.map((sd) => (
            <li key={sd.title} className="st-rule"><strong>{sd.title}</strong><p className="st-tip">{sd.rule}</p><Example zh={sd.exampleZh} py={sd.examplePy} vi={sd.exampleVi} /></li>
          ))}
        </ul>
      </div>
      <PhonemeGrid title={t("starter.initials")} list={pack.initials} />
      <PhonemeGrid title={t("starter.finals")} list={pack.finals} />
    </div>
  );
}

/** Thẻ 50 Bộ thủ cơ bản (ô tìm nhanh, lọc trễ để gõ mượt). */
function RadicalsSection({ list, t }: { readonly list: readonly ZhStarterRadical[]; readonly t: T }): ReactNode {
  const [q, setQ] = useState("");
  const needle = useDeferredValue(q.trim().toLowerCase());
  const shown = useMemo(() => (needle ? list.filter((r) => `${r.char} ${r.variant} ${r.hanViet} ${r.meaning} ${r.examples}`.toLowerCase().includes(needle)) : list), [list, needle]);
  return (
    <div className="st-stack" data-testid="starter-radicals">
      <input className="ln-search" type="search" value={q} onChange={(e) => { setQ(e.target.value); }} placeholder={t("starter.search")} aria-label={t("starter.searchLabel")} />
      {shown.length === 0 && <p className="ln-msg" role="status">{t("starter.none")}</p>}
      <ul className="st-grid st-grid--rad">
        {shown.map((r) => (
          <li key={r.char} className="st-card">
            <div className="st-card__top"><strong className="st-rad" lang="zh">{r.char}{r.variant ? ` (${r.variant})` : ""}</strong><span className="st-tag">{t("starter.strokesN", { n: r.strokes })}</span><SpeakBtn text={r.char} /></div>
            <p className="st-rad__name"><strong>{r.hanViet}</strong> — {r.meaning}</p>
            <p className="st-ex">{t("starter.example")} <span lang="zh" className="st-ex__zh">{r.examples}</span></p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Thẻ 8 nét cơ bản & 7 quy tắc thuận bút. */
function StrokesSection({ pack, t }: { readonly pack: ZhStarterPack; readonly t: T }): ReactNode {
  return (
    <div className="st-stack" data-testid="starter-strokes">
      <div className="st-block">
        <h2 className="st-h2">{t("starter.strokeList")}</h2>
        <ul className="st-grid">
          {pack.strokes.map((st) => (
            <li key={st.nameZh} className="st-card">
              <div className="st-card__top"><strong className="st-rad" lang="zh">{st.symbol}</strong><span className="st-tag">{st.nameVi}</span><SpeakBtn text={st.exampleZh} /></div>
              <p className="st-tip"><span lang="zh">{st.nameZh}</span> (<span className="hm-pinyin">{st.pinyin}</span>): {st.tip}</p>
              <p className="st-ex">{t("starter.sample")} <span lang="zh" className="st-ex__zh">{st.exampleZh}</span></p>
            </li>
          ))}
        </ul>
      </div>
      <div className="st-block">
        <h2 className="st-h2">{t("starter.rules")}</h2>
        <ol className="st-list">
          {pack.rules.map((rl) => (
            <li key={rl.step} className="st-rule"><strong>{rl.step}. {rl.title}</strong><p className="st-tip">{rl.detail}</p><p className="st-ex">{t("starter.example")} <span lang="zh" className="st-ex__zh">{rl.exampleZh}</span></p></li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/** Nạp gói Mở đầu một lần (kiểm Zod); null = đang tải, "error" = lỗi. */
function useStarterPack(): ZhStarterPack | null | "error" {
  const [pack, setPack] = useState<ZhStarterPack | null | "error">(null);
  useEffect(() => {
    let live = true;
    void fetch("/packs/zh/starter.json")
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("http"))))
      .then((raw: unknown) => { if (!live) return; const parsed = parseWith(zhStarterPackSchema, raw); setPack(parsed.ok ? parsed.value : "error"); })
      .catch(() => { if (live) setPack("error"); });
    return () => { live = false; };
  }, []);
  return pack;
}

/** Hàng tab ARIA: mũi tên trái/phải vòng quanh, Home/End nhảy đầu/cuối; tab đang chọn mới nhận Tab. */
function StarterTabs({ tab, onPick, base, t }: { readonly tab: StarterTab; readonly onPick: (x: StarterTab) => void; readonly base: string; readonly t: T }): ReactNode {
  const refs = useRef(new Map<StarterTab, HTMLButtonElement>());
  const move = (e: KeyboardEvent): void => {
    const i = TABS.indexOf(tab);
    const d = new Map([["ArrowRight", 1], ["ArrowLeft", -1], ["Home", -i], ["End", TABS.length - 1 - i]]).get(e.key);
    if (d === undefined) return;
    e.preventDefault();
    const next = TABS.at((i + d + TABS.length) % TABS.length) ?? tab;
    onPick(next);
    refs.current.get(next)?.focus();
  };
  return (
    <div className="st-tabs" role="tablist" aria-label={t("starter.tabs")} onKeyDown={move}>
      {TABS.map((x) => (
        <button key={x} ref={(el) => { if (el) refs.current.set(x, el); }} id={`${base}-tab-${x}`} type="button" role="tab" aria-selected={tab === x} aria-controls={`${base}-panel`} tabIndex={tab === x ? 0 : -1} className="st-tab" onClick={() => { onPick(x); }} data-testid={`starter-tab-${x}`}>
          {t(`starter.tab.${x}`)}
        </button>
      ))}
    </div>
  );
}

/** Phần Mở đầu nằm trước HSK 1. */
export function StarterView(): ReactNode {
  const t = useZoneT(CATALOG);
  const base = useId();
  const pack = useStarterPack();
  const [tab, setTab] = useState<StarterTab>("pinyin");
  if (pack === "error") return <p className="ln-msg" role="alert">{t("starter.error")}</p>;
  if (!pack) return <p className="ln-msg" role="status">{t("starter.loading")}</p>;
  return (
    <div className="st-wrap" data-testid="starter-view">
      <div className="st-banner">
        <p>{t("starter.lead")}</p>
        <SiteLink href="/hoc/tu-vung" className="hm-play st-next">{t("starter.next")}</SiteLink>
      </div>
      <StarterTabs tab={tab} onPick={setTab} base={base} t={t} />
      <div id={`${base}-panel`} role="tabpanel" aria-labelledby={`${base}-tab-${tab}`}>
        {tab === "pinyin" && <PinyinSection pack={pack} t={t} />}
        {tab === "radicals" && <RadicalsSection list={pack.radicals} t={t} />}
        {tab === "strokes" && <StrokesSection pack={pack} t={t} />}
      </div>
    </div>
  );
}
