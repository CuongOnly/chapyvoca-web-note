/**
 * @file 05-source/frontend/app-admin/src/content/content-page.tsx
 * @purpose Trang quản trị "Nội dung HSK": quản lý Từ vựng HSK 1–9, Động từ ly hợp, Lượng từ, Từ thương mại, Ngữ pháp dạng bảng nhẹ 50 dòng/trang + thêm/sửa/xoá mềm (hỏi lại trước khi xoá)/khôi phục (cả mục đã xoá) + Xuất/Nhập Excel; tìm kiếm chờ ngừng gõ 300 ms mới hỏi máy chủ; mở form sửa → cuộn tới form
 * @exports ContentPage
 * @reuses @classplay/api-client, @classplay/schemas, file-io (download), content-editor, content-import
 * @standards UX (xác nhận thao tác phá huỷ, báo lỗi rõ), MOB, PERFORMANCE (chỉ vẽ 50 dòng/trang, debounce tìm kiếm), CC-01
 * @change openspec/changes/add-admin-hsk-cms
 */
import { adminResetPackItem, adminSetPackItem, exportPackItems, getAdminPackItems } from "@classplay/api-client";
import { isGrammarPackKey, ZH_LEVELS, type ZhLevel, type ZhPackItem } from "@classplay/schemas";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { download } from "../file-io";
import { ContentEditor } from "./content-editor";
import { ContentImport } from "./content-import";

type KindKey = "tu_vung_mau" | "dong_tu_ly_hop" | "luong_tu" | "tu_thuong_mai" | "grammar";
const KINDS: readonly { readonly id: KindKey; readonly label: string }[] = [
  { id: "tu_vung_mau", label: "Từ vựng HSK" },
  { id: "dong_tu_ly_hop", label: "Động từ ly hợp" },
  { id: "luong_tu", label: "Lượng từ" },
  { id: "tu_thuong_mai", label: "Từ thương mại" },
  { id: "grammar", label: "Ngữ pháp" },
];
const PAGE_SIZE = 50;
const EXPLAIN_PREVIEW = 120;
const SEARCH_WAIT_MS = 300;
const SOURCE_LABEL = new Map<ZhPackItem["source"], string>([["base", "Bản gốc"], ["edited", "Đã sửa"], ["added", "Mới thêm"], ["deleted", "Đã xoá"]]);

/** Dựng packKey chuẩn cho server. */
const makePackKey = (kind: KindKey, level: ZhLevel): string => (kind === "grammar" ? `grammar:${level}` : `vocab:${kind}:${level}`);

/** Tên ngắn của một mục (cho câu hỏi xác nhận). */
const nameOf = (it: ZhPackItem): string => ("title" in it.payload ? it.payload.title : `${it.payload.zh} (${it.payload.meaning})`);

interface RowActions { readonly onEdit: (i: ZhPackItem) => void; readonly onDelete: (i: ZhPackItem) => void; readonly onReset: (i: ZhPackItem) => void }

/** Một dòng trong bảng nội dung; mục đã xoá gạch ngang, chỉ còn nút Khôi phục. */
function ItemRow({ it, act }: { readonly it: ZhPackItem; readonly act: RowActions }): ReactNode {
  const p = it.payload;
  const gone = it.source === "deleted";
  return (
    <tr className={gone ? "ad-row--deleted" : undefined}>
      <td>{it.id}</td>
      {"title" in p ? <><td>{p.title}</td><td>{p.explanation.slice(0, EXPLAIN_PREVIEW)}</td></> : <><td lang="zh">{p.zh}</td><td>{p.pinyin}</td><td>{p.hanViet}</td><td>{p.meaning}</td><td>{p.wordType}</td></>}
      <td><span className={`ad-src ad-src--${it.source}`}>{SOURCE_LABEL.get(it.source) ?? it.source}</span></td>
      <td>
        <div className="cp-toolbar">
          {!gone && <button type="button" className="cp-button" onClick={() => { act.onEdit(it); }}>Sửa</button>}
          {it.source !== "base" && <button type="button" className="cp-button" onClick={() => { act.onReset(it); }} data-testid={`content-reset-${String(it.id)}`}>Khôi phục</button>}
          {!gone && <button type="button" className="cp-button" onClick={() => { act.onDelete(it); }} data-testid={`content-delete-${String(it.id)}`}>Xoá</button>}
        </div>
      </td>
    </tr>
  );
}

/** Bảng 50 dòng gọn nhẹ. */
function ItemsTable({ packKey, items, act }: { readonly packKey: string; readonly items: readonly ZhPackItem[]; readonly act: RowActions }): ReactNode {
  if (items.length === 0) return <p className="ad-note">Không có dữ liệu khớp bộ lọc.</p>;
  const grammar = isGrammarPackKey(packKey);
  return (
    <div className="ad-scroll">
      <table className="ad-table" data-testid="content-table">
        <thead>
          <tr>
            <th>ID</th>
            {grammar ? <><th>Tiêu đề</th><th>Giải thích</th></> : <><th>Chữ Hán</th><th>Pinyin</th><th>Hán Việt</th><th>Nghĩa</th><th>Loại từ</th></>}
            <th>Nguồn</th><th>Thao tác</th>
          </tr>
        </thead>
        <tbody>{items.map((it) => <ItemRow key={it.id} it={it} act={act} />)}</tbody>
      </table>
    </div>
  );
}

/** Thanh lọc + nút thao tác trên đầu trang. */
function FilterBar(props: {
  readonly kind: KindKey; readonly level: ZhLevel; readonly q: string; readonly showImport: boolean;
  readonly onKind: (k: KindKey) => void; readonly onLevel: (lv: ZhLevel) => void; readonly onQ: (v: string) => void;
  readonly onAdd: () => void; readonly onExport: () => void; readonly onToggleImport: () => void;
}): ReactNode {
  return (
    <div className="cp-toolbar">
      <select className="cp-select" aria-label="Loại nội dung" value={props.kind} onChange={(e) => { const f = KINDS.find((k) => k.id === e.target.value); if (f) props.onKind(f.id); }}>
        {KINDS.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}
      </select>
      <select className="cp-select" aria-label="Cấp HSK" value={props.level} onChange={(e) => { const f = ZH_LEVELS.find((lv) => lv === e.target.value); if (f) props.onLevel(f); }}>
        {ZH_LEVELS.map((lv) => <option key={lv} value={lv}>HSK {lv}</option>)}
      </select>
      <input className="cp-input" type="search" aria-label="Tìm trong gói" placeholder="Tìm chữ Hán, pinyin, nghĩa…" value={props.q} onChange={(e) => { props.onQ(e.target.value); }} />
      <button type="button" className="cp-button cp-button--primary" onClick={props.onAdd}>+ Thêm mới</button>
      <button type="button" className="cp-button" onClick={props.onExport}>Xuất Excel</button>
      <button type="button" className="cp-button" onClick={props.onToggleImport}>{props.showImport ? "Đóng nhập Excel" : "Nhập Excel"}</button>
    </div>
  );
}

/** Giá trị trễ: chỉ đổi sau khi `value` đứng yên `ms`. */
function useDebounced<T>(value: T, ms: number): T {
  const [v, setV] = useState(value);
  useEffect(() => { const id = setTimeout(() => { setV(value); }, ms); return () => { clearTimeout(id); }; }, [value, ms]);
  return v;
}

interface ListState { readonly items: readonly ZhPackItem[]; readonly total: number; readonly editedCount: number; readonly deletedCount: number; readonly loading: boolean; readonly error: string | null }
const EMPTY: ListState = { items: [], total: 0, editedCount: 0, deletedCount: 0, loading: false, error: null };

/** Nạp một trang của gói (đổi gói/tìm/trang → nạp lại; kết quả cũ đến muộn bị bỏ). */
function usePackItems(packKey: string, q: string, page: number): readonly [ListState, () => void, (msg: string) => void] {
  const [state, setState] = useState<ListState>(EMPTY);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let live = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    void getAdminPackItems({ packKey, q, page, pageSize: PAGE_SIZE }).then((r) => {
      if (!live) return;
      setState(r.ok ? { items: r.value.items, total: r.value.total, editedCount: r.value.editedCount, deletedCount: r.value.deletedCount, loading: false, error: null } : { ...EMPTY, error: "Không tải được danh sách nội dung." });
    });
    return () => { live = false; };
  }, [packKey, q, page, tick]);
  const reload = useCallback(() => { setTick((n) => n + 1); }, []);
  const fail = useCallback((msg: string) => { setState((s) => ({ ...s, error: msg })); }, []);
  return [state, reload, fail];
}

/** Thao tác trên từng dòng: xoá (hỏi lại), khôi phục; lỗi → báo trên đầu trang. */
function useRowActions(packKey: string, reload: () => void, fail: (msg: string) => void, onEdit: (i: ZhPackItem) => void): RowActions {
  const done = (ok: boolean, msg: string): void => { if (ok) reload(); else fail(msg); };
  return {
    onEdit,
    onDelete: (it) => {
      if (!confirm(`Xoá "${nameOf(it)}" khỏi gói? Học viên sẽ không thấy mục này nữa (khôi phục được).`)) return;
      void adminSetPackItem({ packKey, itemId: it.id, op: "delete" }).then((r) => { done(r.ok, "Chưa xoá được — thử lại nhé."); });
    },
    onReset: (it) => { void adminResetPackItem({ packKey, itemId: it.id }).then((r) => { done(r.ok, "Chưa khôi phục được — thử lại nhé."); }); },
  };
}

/** Trang quản trị nội dung HSK. */
export function ContentPage(): ReactNode {
  const [kind, setKind] = useState<KindKey>("tu_vung_mau");
  const [level, setLevel] = useState<ZhLevel>("1");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<ZhPackItem | null | undefined>(undefined);
  const [showImport, setShowImport] = useState(false);
  const packKey = makePackKey(kind, level);
  const [state, reload, fail] = usePackItems(packKey, useDebounced(q, SEARCH_WAIT_MS), page);
  const editorRef = useRef<HTMLDivElement>(null);
  useEffect(() => { if (editing !== undefined) editorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }, [editing]);
  const act = useRowActions(packKey, reload, fail, setEditing);
  const totalPages = Math.max(1, Math.ceil(state.total / PAGE_SIZE));
  const exportNow = (): void => { void exportPackItems(packKey).then((r) => { if (r.ok) download(r.value.blob, r.value.filename); else fail("Chưa xuất được Excel — thử lại nhé."); }); };
  return (
    <section className="cp-stack" data-testid="content-page">
      <div className="cp-card cp-stack">
        <FilterBar kind={kind} level={level} q={q} showImport={showImport} onKind={(k) => { setKind(k); setPage(1); }} onLevel={(lv) => { setLevel(lv); setPage(1); }} onQ={(v) => { setQ(v); setPage(1); }} onAdd={() => { setEditing(null); }} onExport={exportNow} onToggleImport={() => { setShowImport((v) => !v); }} />
        <p className="ad-meta">Tổng: <strong>{state.total}</strong> mục · Đã chỉnh/thêm: <strong>{state.editedCount}</strong> · Đã xoá: <strong>{state.deletedCount}</strong> · Trang {page}/{totalPages}</p>
        {state.error && <p className="ad-error" role="alert">{state.error}</p>}
      </div>
      {showImport && <ContentImport packKey={packKey} onApplied={reload} />}
      <div ref={editorRef}>{editing !== undefined && <ContentEditor packKey={packKey} item={editing} onDone={() => { setEditing(undefined); reload(); }} onCancel={() => { setEditing(undefined); }} />}</div>
      {state.loading && state.items.length === 0 ? <p className="ad-note" role="status">Đang tải…</p> : <ItemsTable packKey={packKey} items={state.items} act={act} />}
      <div className="cp-toolbar">
        <button type="button" className="cp-button" disabled={page <= 1} onClick={() => { setPage((p) => p - 1); }}>← Trang trước</button>
        <span>Trang {page} / {totalPages}</span>
        <button type="button" className="cp-button" disabled={page >= totalPages} onClick={() => { setPage((p) => p + 1); }}>Trang sau →</button>
      </div>
    </section>
  );
}
