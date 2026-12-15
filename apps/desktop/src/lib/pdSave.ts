import { t } from "./i18n/index.svelte";
import type { ExportResult, PdOpened } from "./backend";

const pad = (n: number): string => String(n).padStart(2, "0");

/** The file name the PD capture save dialog proposes (FR TGE83E):
 * `powerz-pd-YYYYMMDD-HHMMSS.pdcap` in local time. */
export function defaultPdCaptureName(now: Date): string {
  const date = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  const time = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  return `powerz-pd-${date}-${time}.pdcap`;
}

/** `1 record`, `1,234 records`. */
export function recordsText(records: number): string {
  return t(records === 1 ? "{0} record" : "{0} records", records.toLocaleString("en-US"));
}

/** The notice shown once a PD capture was saved: records written and the file. */
export function pdSaveNoticeText(result: ExportResult): string {
  return t("Saved {0} to {1}", recordsText(result.rows), result.path);
}

/** What the import and damage notices need of an opened capture: its counts, not its
 * rows and status samples (those live in the store). */
export type PdOpenedNotice = Omit<PdOpened, "rows" | "status"> & { rows: { length: number } };

/** The counts of `opened` the notices need. */
export function pdOpenedNotice(opened: PdOpened): PdOpenedNotice {
  return {
    path: opened.path,
    rows: { length: opened.rows.length },
    dropped: opened.dropped,
    damaged_line: opened.damaged_line,
    oversized: opened.oversized,
    skipped: opened.skipped,
    truncated: opened.truncated,
  };
}

/** The notice shown once a vendor PD log was imported (FR TGE83E, AC .6). */
export function pdImportNoticeText(imported: PdOpenedNotice): string {
  let text = t(
    "Imported {0} from the vendor log {1}",
    recordsText(imported.rows.length),
    imported.path,
  );
  // What the import left out of a big or odd log.
  if (imported.oversized > 0) {
    const n = imported.oversized;
    text +=
      n === 1
        ? t("; 1 row with oversized record bytes was skipped")
        : t("; {0} rows with oversized record bytes were skipped", n.toLocaleString("en-US"));
  }
  if (imported.skipped > 0) {
    const n = imported.skipped;
    text +=
      n === 1
        ? t("; 1 row without a whole record was skipped")
        : t("; {0} rows without a whole record were skipped", n.toLocaleString("en-US"));
  }
  if (imported.truncated) {
    text += t("; the log has more rows than the import takes, only the first ones were imported");
  }
  return text;
}

/** The notice shown when an opened PD capture file is damaged (AC-TGE83E.3): the
 * records loaded and the line where reading stopped; `null` for a whole file. */
export function pdOpenDamageText(opened: PdOpenedNotice): string | null {
  if (opened.damaged_line === null) return null;
  return t(
    "Loaded {0}; the file is damaged at line {1}",
    recordsText(opened.rows.length),
    opened.damaged_line.toLocaleString("en-US"),
  );
}
