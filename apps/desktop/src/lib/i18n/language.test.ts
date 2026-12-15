import { afterEach, describe, expect, it } from "vitest";
import { GLOSSARY } from "../glossary";
import { firmwareNotes } from "../firmwareFile";
import { rowLabel } from "../pdTable";
import { deviceOptionLabel } from "../format";
import type { DeviceListing, FirmwareFileInfo } from "../backend";
import {
  chooseLanguage,
  loadLanguage,
  resolveLanguage,
  t,
  tc,
  translateMessage,
} from "./index.svelte";
import { core } from "./core";
import { errors } from "./errors";
import { glossary } from "./glossary";
import { measurements } from "./measurements";
import { protocols } from "./protocols";

afterEach(() => chooseLanguage("system"));

describe("desktop UI language", () => {
  it("follows Chinese system locales with an explicit override and English fallback", () => {
    for (const tag of ["zh", "zh-CN", "zh-Hans-CN", "zh_TW", "ZH-Hant-HK"])
      expect(resolveLanguage("system", tag)).toBe("zh-CN");
    for (const tag of ["", "C", "en-US", "ja", "zhx"])
      expect(resolveLanguage("system", tag)).toBe("en");
    expect(resolveLanguage("en", "zh-CN")).toBe("en");
    expect(resolveLanguage("zh-CN", "en-US")).toBe("zh-CN");
    const storage = { getItem: () => "bogus", setItem: () => {} };
    expect(loadLanguage(storage)).toBe("system");
    expect(
      loadLanguage({
        ...storage,
        getItem: () => {
          throw new Error("blocked");
        },
      }),
    ).toBe("system");
  });
  it("separates UI, meter and protocol terminology", () => {
    chooseLanguage("zh-CN");
    expect(t("Interface language")).toBe("界面语言");
    expect(t("Language")).toBe("测试仪语言");
    expect(tc("tab", "Meter")).toBe("实时测量");
    expect(t("Meter")).toBe("测试仪");
    expect(tc("tab", "Trigger")).toBe("快充协议");
    expect(t("Trigger")).toBe("协议诱骗");
    expect(t("Charge")).toBe("容量");
    expect(t("Energy")).toBe("能量");
    expect(t("Whole session")).toBe("所有时间");
    expect(tc("readout", "VBUS")).toBe("电压（VBUS）");
    expect(tc("readout", "IBUS")).toBe("电流（IBUS）");
    expect(t("VBUS")).toBe("电压");
    expect(t("IBUS")).toBe("电流");
    expect(t("VBUS (V)")).toBe("电压 (V)");
    expect(t("IBUS (A)")).toBe("电流 (A)");
    chooseLanguage("en");
    expect(tc("tab", "Trigger")).toBe("Trigger");
    expect(t("Language")).toBe("Language");
    expect(tc("readout", "VBUS")).toBe("VBUS");
    expect(tc("readout", "IBUS")).toBe("IBUS");
    expect(t("Whole session")).toBe("Whole session");
  });
  it("keeps the decoded PD summary in screen reader labels in both languages", () => {
    const summary = "Source_Capabilities: Fixed 5.00 V 3.00 A, Battery 9.00 V 27.00 W";
    for (const language of ["zh-CN", "en"] as const) {
      chooseLanguage(language);
      expect(
        rowLabel({
          index: 0,
          elapsed_ms: 12,
          kind: "message",
          sop: "SOP",
          name: "Source_Capabilities",
          message_id: 0,
          direction: "source_to_sink",
          objects: 2,
          spec_revision: "3.x",
          vbus_v: 5,
          ibus_a: 0,
          summary,
        }),
      ).toContain(summary);
    }
  });
  it("keeps paths, unknown diagnostics, masked serials and raw values intact", () => {
    chooseLanguage("zh-CN");
    const path = "/tmp/English/$&{1}(KM003C).csv";
    expect(t("Download {0}", path)).toContain(path);
    expect(translateMessage(path)).toBe(path);
    expect(t("toString")).toBe("toString");
    expect(translateMessage("The meter was unplugged.")).toBe("测试仪已拔出。");
    expect(translateMessage("The memory read at 0x1234 ended early.")).toContain("0x1234");
    const device = {
      id: "test",
      model: "KM003C",
      serial: "English",
      demo_scenario: null,
      mode: "application",
    } as DeviceListing;
    expect(deviceOptionLabel(device, false)).toBe("KM003C — English");
    expect(deviceOptionLabel(device, true)).toBe("KM003C");
  });
  it("selects firmware notes verbatim and falls back when the Chinese field is missing", () => {
    const file = {
      release_notes_zh: "原厂中文说明",
      release_notes_en: "Original text",
    } as FirmwareFileInfo;
    chooseLanguage("zh-CN");
    expect(firmwareNotes(file)).toEqual(["原厂中文说明"]);
    expect(firmwareNotes({ ...file, release_notes_zh: "   " })).toEqual(["Original text"]);
    chooseLanguage("en");
    expect(firmwareNotes(file)).toEqual(["Original text"]);
  });
  it("covers all glossary explanations and preserves every numbered argument", () => {
    chooseLanguage("zh-CN");
    for (const entry of Object.values(GLOSSARY)) {
      expect(t(entry.short), entry.term).not.toBe(entry.short);
      if (entry.long) expect(t(entry.long), entry.term).not.toBe(entry.long);
    }
    const args = (s: string) => [...new Set(s.match(/\{\d+\}/g))].sort();
    const seen = new Set<string>();
    for (const table of [core, errors, glossary, measurements, protocols]) {
      for (const [key, translation] of Object.entries(table)) {
        expect(seen.has(key), key).toBe(false);
        seen.add(key);
        expect(translation.trim(), key).not.toBe("");
        expect(args(translation), key).toEqual(args(key));
      }
    }
  });
});
