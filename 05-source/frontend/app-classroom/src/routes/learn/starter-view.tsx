/**
 * @file 05-source/frontend/app-classroom/src/routes/learn/starter-view.tsx
 * @purpose Phần Mở đầu nằm trước HSK 1 (/hoc/mo-dau): 3 thẻ con — Pinyin & Thanh điệu (21 thanh mẫu, 36 vận mẫu, 5 thanh, 3 biến điệu), 50 Bộ thủ cơ bản (có lọc nhanh), Nét & 7 quy tắc thuận bút; tải lười từ /packs/zh/starter.json và kiểm Zod
 * @exports StarterView
 * @reuses @classplay/schemas (zhStarterPackSchema, ZhStarterPack), learn-bits (SpeakBtn), site/site-link
 * @standards SEC-24 (kiểm Zod), UX, MOB, rule 7 (lang="zh"), CC-01
 * @change openspec/changes/add-zh-starter-module
 */
import { parseWith, zhStarterPackSchema, type ZhStarterPack, type ZhStarterPhoneme, type ZhStarterRadical } from "@classplay/schemas";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { SiteLink } from "../site/site-link";
import { SpeakBtn } from "./learn-bits";

type StarterTab = "pinyin" | "radicals" | "strokes";
const SUB_TABS: readonly { readonly id: StarterTab; readonly label: string }[] = [
  { id: "pinyin", label: "Pinyin & Thanh điệu" },
  { id: "radicals", label: "50 Bộ thủ cơ bản" },
  { id: "strokes", label: "Nét & Thuận bút" },
];

/** Lưới thanh mẫu hoặc vận mẫu. */
function PhonemeGrid({ title, list }: { readonly title: string; readonly list: readonly ZhStarterPhoneme[] }): ReactNode {
  return (
    <div className="st-block">
      <h2 className="st-h2">{title}</h2>
      <ul className="st-grid">
        {list.map((p) => (
          <li key={`${title}-${p.symbol}`} className="st-card">
            <div className="st-card__top">
              <strong className="st-sym">{p.symbol}</strong>
              <span className="st-tag">{p.group}</span>
              <SpeakBtn text={p.exampleZh} />
            </div>
            <p className="st-tip">{p.tip}</p>
            <p className="st-ex"><span lang="zh" className="st-ex__zh">{p.exampleZh}</span> <span className="hm-pinyin">{p.examplePy}</span> — {p.exampleVi}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Thẻ Pinyin, Thanh điệu & Biến điệu. */
function PinyinSection({ pack }: { readonly pack: ZhStarterPack }): ReactNode {
  return (
    <div className="st-stack" data-testid="starter-pinyin">
      <div className="st-block">
        <h2 className="st-h2">4 Thanh điệu + Thanh nhẹ</h2>
        <ul className="st-grid">
          {pack.tones.map((tn) => (
            <li key={tn.num} className="st-card">
              <div className="st-card__top">
                <strong className="st-sym">{tn.mark || "·"}</strong>
                <span className="st-tag">{tn.name}</span>
                <SpeakBtn text={tn.exampleZh} />
              </div>
              <p className="st-pitch">{tn.pitch}</p>
              <p className="st-tip">{tn.tip}</p>
              <p className="st-ex"><span lang="zh" className="st-ex__zh">{tn.exampleZh}</span> <span className="hm-pinyin">{tn.examplePy}</span> — {tn.exampleVi}</p>
            </li>
          ))}
        </ul>
      </div>
      <div className="st-block">
        <h2 className="st-h2">Quy tắc biến điệu quan trọng</h2>
        <ul className="st-list">
          {pack.sandhi.map((sd) => (
            <li key={sd.title} className="st-rule">
              <strong>{sd.title}</strong>
              <p className="st-tip">{sd.rule}</p>
              <p className="st-ex"><span lang="zh" className="st-ex__zh">{sd.exampleZh}</span> <span className="hm-pinyin">{sd.examplePy}</span> — {sd.exampleVi}</p>
            </li>
          ))}
        </ul>
      </div>
      <PhonemeGrid title="21 Thanh mẫu (Phụ âm đầu)" list={pack.initials} />
      <PhonemeGrid title="36 Vận mẫu (Vần)" list={pack.finals} />
    </div>
  );
}

/** Thẻ 50 Bộ thủ cơ bản (có ô tìm nhanh). */
function RadicalsSection({ list }: { readonly list: readonly ZhStarterRadical[] }): ReactNode {
  const [q, setQ] = useState("");
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return list;
    return list.filter((r) => `${r.char} ${r.variant} ${r.hanViet} ${r.meaning} ${r.examples}`.toLowerCase().includes(needle));
  }, [list, q]);

  return (
    <div className="st-stack" data-testid="starter-radicals">
      <input className="ln-search" type="search" value={q} onChange={(e) => { setQ(e.target.value); }} placeholder="Tìm bộ thủ theo chữ, Hán Việt, nghĩa…" aria-label="Tìm bộ thủ" />
      <ul className="st-grid st-grid--rad">
        {shown.map((r) => (
          <li key={r.char} className="st-card">
            <div className="st-card__top">
              <strong className="st-rad" lang="zh">{r.char}{r.variant ? ` (${r.variant})` : ""}</strong>
              <span className="st-tag">{r.strokes} nét</span>
              <SpeakBtn text={r.char} />
            </div>
            <p className="st-rad__name"><strong>{r.hanViet}</strong> — {r.meaning}</p>
            <p className="st-ex">Ví dụ: <span lang="zh" className="st-ex__zh">{r.examples}</span></p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Thẻ 8 nét cơ bản & 7 quy tắc thuận bút. */
function StrokesSection({ pack }: { readonly pack: ZhStarterPack }): ReactNode {
  return (
    <div className="st-stack" data-testid="starter-strokes">
      <div className="st-block">
        <h2 className="st-h2">8 Nét viết cơ bản</h2>
        <ul className="st-grid">
          {pack.strokes.map((st) => (
            <li key={st.nameZh} className="st-card">
              <div className="st-card__top">
                <strong className="st-rad" lang="zh">{st.symbol}</strong>
                <span className="st-tag">{st.nameVi}</span>
                <SpeakBtn text={st.exampleZh} />
              </div>
              <p className="st-tip"><span lang="zh">{st.nameZh}</span> (<span className="hm-pinyin">{st.pinyin}</span>): {st.tip}</p>
              <p className="st-ex">Chữ mẫu: <span lang="zh" className="st-ex__zh">{st.exampleZh}</span></p>
            </li>
          ))}
        </ul>
      </div>
      <div className="st-block">
        <h2 className="st-h2">7 Quy tắc thuận bút</h2>
        <ol className="st-list">
          {pack.rules.map((rl) => (
            <li key={rl.step} className="st-rule">
              <strong>{rl.step}. {rl.title}</strong>
              <p className="st-tip">{rl.detail}</p>
              <p className="st-ex">Ví dụ: <span lang="zh" className="st-ex__zh">{rl.exampleZh}</span></p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/** Phần Mở đầu nằm trước HSK 1. */
export function StarterView(): ReactNode {
  const [pack, setPack] = useState<ZhStarterPack | null>(null);
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState<StarterTab>("pinyin");

  useEffect(() => {
    let live = true;
    void fetch("/packs/zh/starter.json")
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("http"))))
      .then((raw: unknown) => {
        if (!live) return;
        const parsed = parseWith(zhStarterPackSchema, raw);
        if (parsed.ok) setPack(parsed.value);
        else setFailed(true);
      })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, []);

  if (failed) return <p className="ln-msg">Không tải được nội dung Mở đầu. Hãy thử tải lại trang.</p>;
  if (!pack) return <p className="ln-msg">Đang tải nội dung Mở đầu…</p>;

  return (
    <div className="st-wrap" data-testid="starter-view">
      <div className="st-banner">
        <p><strong>Bước 0 trước HSK 1:</strong> Nắm vững Pinyin, thanh điệu, 50 bộ thủ và quy tắc thuận bút để học HSK 1 nhanh gấp đôi.</p>
        <SiteLink href="/hoc/tu-vung" className="hm-play st-next">Vào học HSK 1 →</SiteLink>
      </div>
      <div className="st-tabs" role="tablist" aria-label="Nội dung Mở đầu">
        {SUB_TABS.map((x) => (
          <button key={x.id} type="button" role="tab" aria-selected={tab === x.id} className="st-tab" onClick={() => { setTab(x.id); }} data-testid={`starter-tab-${x.id}`}>
            {x.label}
          </button>
        ))}
      </div>
      {tab === "pinyin" && <PinyinSection pack={pack} />}
      {tab === "radicals" && <RadicalsSection list={pack.radicals} />}
      {tab === "strokes" && <StrokesSection pack={pack} />}
    </div>
  );
}
