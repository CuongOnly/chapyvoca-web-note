// @purpose Spec i18n: default Vietnamese, switch to English, persistence through an injected port.
// @standards CC-13, TS-03 (synthetic data only)
import { describe, expect, it } from "vitest";
import { createLocaleStore, type LocalePreferencePort } from "../../src/i18n/locale-store";

function memoryPort(initial?: unknown): LocalePreferencePort & { saved: unknown } {
  const port = {
    saved: initial,
    load: () => Promise.resolve(port.saved as never),
    save: (l: unknown) => { port.saved = l; return Promise.resolve(); },
  };
  return port;
}

describe("Vietnamese by default, English on request", () => {
  it("First start", async () => {
    expect((await createLocaleStore(memoryPort())).current).toBe("vi");
  });

  it("Teacher switches to English", async () => {
    const port = memoryPort();
    const store = await createLocaleStore(port);
    const seen: string[] = [];
    const stop = store.subscribe((l) => seen.push(l));
    await store.set("en");
    expect(store.current).toBe("en");
    expect(seen).toEqual(["en"]);
    stop();
    expect((await createLocaleStore(port)).current).toBe("en"); // survives a reload
  });
});

describe("Locale choice is stored without credentials storage", () => {
  it("Corrupted saved preference", async () => {
    expect((await createLocaleStore(memoryPort("fr"))).current).toBe("vi");
  });
});
