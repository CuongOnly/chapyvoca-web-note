/**
 * @file 05-source/frontend/app-admin/src/settings/setting-field.tsx
 * @purpose Một dòng cài đặt: ô nhập theo kiểu của registry (bật/tắt, lựa chọn, số, chữ), Lưu, Về mặc định, ai đổi lúc nào; lỗi hiện cạnh ô
 * @exports SettingField, kindOf
 * @reuses @classplay/schemas (SettingDef), i18n/t
 * @standards rule 7, MOB (mục tiêu ≥ 48 px), UX (không chỉ dùng màu để báo lỗi)
 * @change openspec/changes/add-admin-console
 */
import type { SettingDef } from "@classplay/schemas";
import { useState } from "react";
import { t } from "../i18n/t";

/** Kiểu ô nhập suy từ mặc định + schema. */
export function kindOf(d: SettingDef): { readonly kind: "bool" | "number" | "text" | "date" } | { readonly kind: "choice"; readonly options: readonly string[] } {
  const s: unknown = d.schema;
  if (typeof s === "object" && s !== null && "options" in s && Array.isArray(s.options)) return { kind: "choice", options: s.options.map(String) };
  if (typeof d.defaultValue === "boolean") return { kind: "bool" };
  if (typeof d.defaultValue === "string" && /^\d{4}-\d{2}-\d{2}$/u.test(d.defaultValue)) return { kind: "date" }; // ngày (vd. ngày mở bán gói) → ô chọn ngày
  return { kind: typeof d.defaultValue === "number" ? "number" : "text" };
}

/** Nhãn một lựa chọn: khoá i18n `<nhãn>.<giá trị>` nếu có, không thì chính giá trị. */
function optionLabel(def: SettingDef, option: string): string {
  const key = def.labelKey + "." + option;
  const label = t(key);
  return label === key ? option : label;
}

/** Ô nhập (giá trị nháp là chuỗi/boolean). */
function Input({ def, value, onChange }: { readonly def: SettingDef; readonly value: unknown; readonly onChange: (v: unknown) => void }) {
  const k = kindOf(def);
  const id = "set-" + def.key;
  if (k.kind === "bool") return <input id={id} type="checkbox" checked={value === true} onChange={(e) => { onChange(e.currentTarget.checked); }} />;
  if (k.kind === "choice") {
    return <select id={id} className="cp-select" value={String(value)} onChange={(e) => { onChange(e.currentTarget.value); }}>{k.options.map((o) => <option key={o} value={o}>{optionLabel(def, o)}</option>)}</select>;
  }
  return <input id={id} type={k.kind === "date" ? "date" : k.kind === "number" ? "number" : "text"} value={String(value)} onChange={(e) => { onChange(k.kind === "number" ? Number(e.currentTarget.value) : e.currentTarget.value); }} />;
}

/** Thuộc tính một dòng. */
export interface SettingFieldProps {
  readonly def: SettingDef;
  readonly value: unknown;
  readonly changed: { readonly by: string; readonly at: string } | null;
  readonly onSave: (value: unknown) => Promise<string | null>;
  readonly onReset: () => Promise<string | null>;
}

/** Một cài đặt. */
export function SettingField(p: SettingFieldProps) {
  const [draft, setDraft] = useState<unknown>(p.value);
  const [note, setNote] = useState("");
  const act = (fn: () => Promise<string | null>): void => { void fn().then((e) => { setNote(e ?? t("admin.settings.saved")); }); };
  return (
    <div className="ad-setting">
      <label htmlFor={"set-" + p.def.key}>{t(p.def.labelKey)}</label>
      <Input def={p.def} value={draft} onChange={setDraft} />
      <div className="ad-setting-actions">
        <button type="button" className="cp-button" onClick={() => { act(() => p.onSave(draft)); }}>{t("admin.settings.save")}</button>
        <button type="button" className="cp-button ad-ghost" onClick={() => { setDraft(p.def.defaultValue); act(p.onReset); }}>{t("admin.settings.reset")}</button>
      </div>
      <small className="ad-meta">{p.changed ? t("admin.settings.changedBy", { who: p.changed.by, when: new Date(p.changed.at).toLocaleString() }) : t("admin.settings.default")}</small>
      <small className="ad-note" role="status" aria-live="polite">{note}</small>
    </div>
  );
}
