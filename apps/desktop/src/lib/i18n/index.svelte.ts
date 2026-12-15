import { fromStore, writable } from "svelte/store";
import { browserStorage, type ThemeStorage } from "../theme";
import { core } from "./core";
import { glossary } from "./glossary";
import { measurements } from "./measurements";
import { protocols } from "./protocols";
import { errors, localizeError } from "./errors";

/** UI only. Never read this preference from, or send it to, a connected meter. */
export const LANGUAGE_KEY = "open-powerz.interface-language";
export type Language = "zh-CN" | "en";
export type Preference = Language | "system";

export function loadLanguage(storage: ThemeStorage | undefined): Preference {
  try {
    const value = storage?.getItem(LANGUAGE_KEY);
    if (value === "en" || value === "zh-CN") return value;
  } catch {
    // Private browsing may deny all access to storage.
  }
  return "system";
}

export function resolveLanguage(choice: Preference, tag: string): Language {
  if (choice !== "system") return choice;
  return /^zh(?:[-_]|$)/i.test(tag) ? "zh-CN" : "en";
}

const choice = fromStore(writable<Preference>("system"));
const system = fromStore(writable("en"));

export function languageChoice(): Preference {
  return choice.current;
}

export function isChinese(): boolean {
  return resolveLanguage(choice.current, system.current) === "zh-CN";
}

function updateLanguage() {
  system.current = navigator.language;
  document.documentElement.lang = resolveLanguage(choice.current, system.current);
}

/** Called once before mount. A change of language never reloads the window or the session. */
export function initLanguage(cancelTooLate: string): () => void {
  // The firmware UI and Rust share this canonical message via a Vite raw import.
  zh[cancelTooLate.trim()] = "已开始擦除，无法再取消升级。";
  choice.current = loadLanguage(browserStorage());
  updateLanguage();
  window.addEventListener("languagechange", updateLanguage);
  return () => window.removeEventListener("languagechange", updateLanguage);
}

export function chooseLanguage(value: string): void {
  if (value !== "system" && value !== "en" && value !== "zh-CN") return;
  choice.current = value;
  if (typeof window === "undefined") return;
  updateLanguage();
  try {
    browserStorage()?.setItem(LANGUAGE_KEY, value);
  } catch {
    // Still apply the choice for this session.
  }
}

// A null prototype keeps unknown device messages such as "constructor" verbatim.
const zh: Record<string, string | undefined> = Object.assign(
  Object.create(null) as Record<string, string | undefined>,
  glossary,
  measurements,
  protocols,
  errors,
  core,
);

/** Only interpolate fixed templates. Inserted paths, serials and packet data remain verbatim. */
export function t(source: string, ...args: (string | number)[]): string {
  const text = isChinese() ? (zh[source] ?? source) : source;
  if (!args.length) return text;
  return text.replace(/\{(\d+)\}/g, (match, index: string) => String(args[Number(index)] ?? match));
}

/** Localise known backend diagnostics without guessing at unknown device details. */
export function translateMessage(message: string): string {
  if (!isChinese()) return message;
  return zh[message] ?? localizeError(message) ?? message;
}

/** Same English label, different meaning (e.g. the Meter tab and the meter itself). */
export function tc(context: string, source: string): string {
  return isChinese() ? (zh[context + "." + source] ?? t(source)) : source;
}
