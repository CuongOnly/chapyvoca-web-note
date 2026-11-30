/**
 * @file 05-source/frontend/app-admin/src/settings/settings-page.tsx
 * @purpose Trang cài đặt: tải giá trị đã đặt, hiện mọi cài đặt của registry theo 4 nhóm; lưu/đặt lại từng cài đặt (server kiểm lại)
 * @exports SettingsPage
 * @reuses settings/plan-discounts (giá các gói), api-client (getAdminSettings, setSiteSetting, resetSiteSetting, toUserMessageKey), @classplay/schemas (SETTINGS, SETTING_GROUPS), settings/setting-field
 * @standards ADR-0013, rule 7, CC-01
 * @change openspec/changes/add-admin-console, openspec/changes/admin-configure-plan-discounts
 */
import { getAdminSettings, resetSiteSetting, setSiteSetting, toUserMessageKey } from "@classplay/api-client";
import { SETTING_GROUPS, SETTINGS } from "@classplay/schemas";
import { useEffect, useState } from "react";
import { t } from "../i18n/t";
import { PlanDiscounts } from "./plan-discounts";
import { SettingField } from "./setting-field";

type Stored = ReadonlyMap<string, { readonly value: unknown; readonly by: string; readonly at: string }>;

/** Trang cài đặt. */
export function SettingsPage() {
  const [stored, setStored] = useState<Stored | null>(null);
  const [error, setError] = useState("");
  const load = (): void => {
    void getAdminSettings().then((r) => {
      if (!r.ok) { setError(t(toUserMessageKey(r.error))); return; }
      setStored(new Map(r.value.settings.map((s) => [s.key, { value: s.value, by: s.updatedBy, at: s.updatedAt }])));
    });
  };
  useEffect(load, []);
  if (!stored) return <p role="status">{error || t("admin.loading")}</p>;
  const save = async (key: string, value: unknown): Promise<string | null> => {
    const r = await setSiteSetting({ params: { key }, body: { value } });
    if (r.ok) load();
    return r.ok ? null : t(toUserMessageKey(r.error));
  };
  const reset = async (key: string): Promise<string | null> => {
    const r = await resetSiteSetting({ params: { key } });
    if (r.ok) load();
    return r.ok ? null : t(toUserMessageKey(r.error));
  };
  return (
    <div className="ad-groups">
      {SETTING_GROUPS.map((g) => (
        <section key={g} className="cp-card ad-group" aria-labelledby={"grp-" + g}>
          <h2 id={"grp-" + g}>{t("admin.group." + g)}</h2>
          {SETTINGS.filter((d) => d.group === g).map((d) => {
            const s = stored.get(d.key);
            return <SettingField key={d.key} def={d} value={s ? s.value : d.defaultValue} changed={s ? { by: s.by, at: s.at } : null}
              onSave={(v) => save(d.key, v)} onReset={() => reset(d.key)} />;
          })}
        </section>
      ))}
      <PlanDiscounts />
    </div>
  );
}
