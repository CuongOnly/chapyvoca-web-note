/**
 * @file 05-source/frontend/app-admin/src/content/content-editor.tsx
 * @purpose Biểu mẫu thêm/sửa 1 mục trong gói HSK (tự đổi trường giữa Từ vựng/Ly hợp/Lượng từ và Ngữ pháp); gửi POST /api/admin/zh-packs/items
 * @exports ContentEditor
 * @reuses @classplay/api-client (adminSetPackItem), @classplay/schemas (isGrammarPackKey, ZhPackItem, ZhPackPayload)
 * @standards UX, MOB, CC-01
 * @change openspec/changes/add-admin-hsk-cms
 */
import { adminSetPackItem } from "@classplay/api-client";
import { isGrammarPackKey, type ZhPackItem, type ZhPackPayload } from "@classplay/schemas";
import { useState, type FormEvent, type ReactNode } from "react";

interface Props {
  readonly packKey: string;
  readonly item: ZhPackItem | null;
  readonly onDone: () => void;
  readonly onCancel: () => void;
}

interface FormValues {
  zh: string; pinyin: string; hanViet: string; meaning: string; wordType: string; lesson: string;
  title: string; explanation: string; examples: string; usage: string;
}

/** Mẫu định dạng ví dụ (đúng kiểu tệp chi tiết — trang học viên tách 3 dòng một ví dụ). */
const EXAMPLE_HINT = ["• 我爱我的家人。", "• Wǒ ài wǒ de jiārén.", "• Tôi yêu gia đình của tôi."].join("\n");

const EMPTY: FormValues = { zh: "", pinyin: "", hanViet: "", meaning: "", wordType: "", lesson: "", title: "", explanation: "", examples: "", usage: "" };

/** Giá trị ban đầu của biểu mẫu. */
function initialValues(item: ZhPackItem | null): FormValues {
  const p = item?.payload;
  if (p && "zh" in p) return { ...EMPTY, zh: p.zh, pinyin: p.pinyin, hanViet: p.hanViet, meaning: p.meaning, wordType: p.wordType, lesson: p.lesson, examples: p.examples ?? "", usage: p.usage ?? "" };
  if (p && "title" in p) return { ...EMPTY, title: p.title, explanation: p.explanation, examples: p.examples };
  return EMPTY;
}

/** Các ô nhập cho gói Ngữ pháp. */
function GrammarFields({ v, set }: { readonly v: FormValues; readonly set: (patch: Partial<FormValues>) => void }): ReactNode {
  return (
    <>
      <label className="cp-field"><span>Tiêu đề ngữ pháp *</span><input className="cp-input" value={v.title} onChange={(e) => { set({ title: e.target.value }); }} required /></label>
      <label className="cp-field"><span>Giải thích *</span><textarea className="cp-input" rows={4} value={v.explanation} onChange={(e) => { set({ explanation: e.target.value }); }} required /></label>
      <label className="cp-field"><span>Ví dụ</span><textarea className="cp-input" rows={3} value={v.examples} onChange={(e) => { set({ examples: e.target.value }); }} /></label>
    </>
  );
}

/** Các ô nhập cho gói Từ vựng / Động từ ly hợp / Lượng từ / Thương mại. */
function VocabFields({ v, set }: { readonly v: FormValues; readonly set: (patch: Partial<FormValues>) => void }): ReactNode {
  return (
    <>
      <label className="cp-field"><span>Chữ Hán *</span><input className="cp-input" value={v.zh} onChange={(e) => { set({ zh: e.target.value }); }} required /></label>
      <label className="cp-field"><span>Pinyin</span><input className="cp-input" value={v.pinyin} onChange={(e) => { set({ pinyin: e.target.value }); }} /></label>
      <label className="cp-field"><span>Hán Việt</span><input className="cp-input" value={v.hanViet} onChange={(e) => { set({ hanViet: e.target.value }); }} /></label>
      <label className="cp-field"><span>Nghĩa tiếng Việt *</span><input className="cp-input" value={v.meaning} onChange={(e) => { set({ meaning: e.target.value }); }} required /></label>
      <label className="cp-field"><span>Loại từ</span><input className="cp-input" value={v.wordType} onChange={(e) => { set({ wordType: e.target.value }); }} /></label>
      <label className="cp-field"><span>Bài / Chủ đề</span><input className="cp-input" value={v.lesson} onChange={(e) => { set({ lesson: e.target.value }); }} /></label>
      <label className="cp-field ad-field--wide"><span>Ví dụ</span>
        <textarea className="cp-input" rows={6} maxLength={4000} value={v.examples} onChange={(e) => { set({ examples: e.target.value }); }} placeholder={EXAMPLE_HINT} />
        <small className="ad-hint">Mỗi ví dụ 3 dòng: chữ Hán · pinyin · nghĩa tiếng Việt, mỗi dòng bắt đầu bằng “• ”. Học viên thấy đúng nội dung này khi mở từ.</small>
      </label>
      <label className="cp-field ad-field--wide"><span>Cách dùng</span><textarea className="cp-input" rows={3} maxLength={4000} value={v.usage} onChange={(e) => { set({ usage: e.target.value }); }} /></label>
    </>
  );
}

/** Form thêm hoặc sửa 1 dòng nội dung. */
export function ContentEditor({ packKey, item, onDone, onCancel }: Props): ReactNode {
  const grammar = isGrammarPackKey(packKey);
  const [v, setV] = useState<FormValues>(() => initialValues(item));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (patch: Partial<FormValues>): void => { setV((cur) => ({ ...cur, ...patch })); };

  const submit = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    setBusy(true); setError(null);
    const payload: ZhPackPayload = grammar
      ? { title: v.title.trim(), explanation: v.explanation.trim(), examples: v.examples.trim() }
      : { zh: v.zh.trim(), pinyin: v.pinyin.trim(), hanViet: v.hanViet.trim(), meaning: v.meaning.trim(), wordType: v.wordType.trim(), lesson: v.lesson.trim(), examples: v.examples.trim(), usage: v.usage.trim() }; // luôn gửi (rỗng = xoá ví dụ khỏi trang học viên)
    const r = await adminSetPackItem({ packKey, itemId: item ? item.id : null, op: "upsert", payload });
    setBusy(false);
    if (!r.ok) { setError("Không lưu được — kiểm tra các trường bắt buộc."); return; }
    onDone();
  };

  return (
    <form className="cp-card cp-stack" onSubmit={(e) => { void submit(e); }} data-testid="content-editor">
      <h3>{item ? `Sửa mục #${String(item.id)}` : "Thêm mục mới"}</h3>
      {grammar ? <GrammarFields v={v} set={set} /> : <VocabFields v={v} set={set} />}
      {error && <p className="ad-error" role="alert">{error}</p>}
      <div className="cp-toolbar">
        <button type="submit" className="cp-button cp-button--primary" disabled={busy}>{busy ? "Đang lưu…" : "Lưu"}</button>
        <button type="button" className="cp-button" onClick={onCancel} disabled={busy}>Huỷ</button>
      </div>
    </form>
  );
}
