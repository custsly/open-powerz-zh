<script lang="ts">
  import { t, translateMessage } from "../i18n/index.svelte";
  import { features } from "../backend";
  import DesktopOnly from "./DesktopOnly.svelte";
  import InfoButton from "./InfoButton.svelte";
  import {
    formatRecordDuration,
    recordRows,
    type RecordMinMaxAvg,
    type RecordsPanel,
  } from "../records.svelte";
  import type { ResolvedTheme } from "../theme";
  import HintText from "./HintText.svelte";
  import RecordChart from "./RecordChart.svelte";
  import RecordDeleteDialog from "./RecordDeleteDialog.svelte";

  let {
    panel,
    connected,
    theme,
    target,
  }: {
    panel: RecordsPanel;
    /** A meter is connected, so its records can be read. */
    connected: boolean;
    theme: ResolvedTheme;
    /** Who a delete goes to, named in its confirm (AC-NWGY72.5). */
    target: string;
  } = $props();

  const rows = $derived(panel.records ? recordRows({ records: panel.records }) : []);
  const busy = $derived(
    panel.loading ||
      panel.downloading !== null ||
      panel.progress !== null ||
      panel.deleting !== null,
  );
  /** The delete being confirmed: a record, `"all"`, or null when no dialog is open. */
  let confirming = $state<{ index: number; name: string } | "all" | null>(null);

  function confirmDelete(typed: string): void {
    const pending = confirming;
    confirming = null;
    if (pending === null) return;
    void panel.delete(pending === "all" ? "all" : pending.index, typed);
  }
  const anyDownloadable = $derived(rows.some((r) => r.downloadable));
  const stats = $derived(panel.openedStats);

  function fmt(v: number, decimals: number): string {
    return v.toFixed(decimals);
  }
  function triple(m: RecordMinMaxAvg | null, decimals: number): [string, string, string] {
    return m ? [fmt(m.min, decimals), fmt(m.max, decimals), fmt(m.avg, decimals)] : ["—", "—", "—"];
  }
</script>

{#if panel.opened && stats}
  {@const rec = panel.opened}
  <section class="record" aria-label={t("Offline record")}>
    <div class="head">
      <h2>{rec.name}</h2>
      <button type="button" onclick={() => panel.close()}>{t("Back to records")}</button>
    </div>
    <dl class="totals">
      <div>
        <dt>{t("Duration")}</dt>
        <dd>{formatRecordDuration(stats.duration_s)}</dd>
      </div>
      <div>
        <dt>{t("Samples")}</dt>
        <dd>{stats.samples}</dd>
      </div>
      <div>
        <dt>{t("Interval")}</dt>
        <dd>{rec.interval_s} s</dd>
      </div>
      <div>
        <dt>{t("Charge")}</dt>
        <dd>{fmt(stats.charge_ah, 6)} Ah</dd>
      </div>
      <div>
        <dt>{t("Energy")}</dt>
        <dd>{fmt(stats.energy_wh, 6)} Wh</dd>
      </div>
    </dl>
    <table class="stats">
      <thead>
        <tr
          ><th scope="col">{t("Channel")}</th><th scope="col">{t("Min")}</th><th scope="col"
            >{t("Max")}</th
          ><th scope="col">{t("Avg")}</th></tr
        >
      </thead>
      <tbody>
        {#each [["VBUS (V)", triple(stats.vbus, 3)], ["IBUS (A)", triple(stats.ibus, 4)], ["Power (W)", triple(stats.power, 3)]] as const as [label, [min, max, avg]] (label)}
          <tr><th scope="row">{t(label)}</th><td>{min}</td><td>{max}</td><td>{avg}</td></tr>
        {/each}
      </tbody>
    </table>
    <RecordChart record={rec} {theme} />
  </section>
{:else}
  <section class="records" aria-label={t("Offline records")}>
    <div class="head">
      <div class="titled">
        <h2>{t("Offline records")}</h2>
        <InfoButton key="section.records" />
      </div>
      <div class="actions">
        {#if panel.progress}
          <span class="progress" role="status">
            {t("Downloading {0} of {1}…", panel.progress.done + 1, panel.progress.total)}
          </span>
        {:else if panel.lastAll !== null}
          <span class="progress" role="status">
            {t("Downloaded {0} of {1}", panel.lastAll, panel.lastAll)}
          </span>
        {/if}
        <DesktopOnly available={features.recordsList} label={t("Refresh")}>
          <button type="button" onclick={() => void panel.refresh()} disabled={!connected || busy}>
            {t("Refresh")}
          </button>
        </DesktopOnly>
        {#if connected && anyDownloadable}
          <DesktopOnly available={features.recordDownload} label={t("Download all")}>
            <button type="button" onclick={() => void panel.downloadAll()} disabled={busy}>
              {t("Download all")}
            </button>
          </DesktopOnly>
        {/if}
        {#if connected && rows.length > 0}
          <DesktopOnly available={features.recordDelete} label={t("Delete all")}>
            <button type="button" onclick={() => (confirming = "all")} disabled={busy}>
              {t("Delete all")}
            </button>
          </DesktopOnly>
        {/if}
      </div>
    </div>
    {#if panel.error}
      <p class="error" role="alert">
        {translateMessage(panel.error.message)}
        <HintText hint={panel.error.hint} />
      </p>
    {/if}
    {#if panel.deleting !== null}
      <p class="progress" role="status">{t("Backing up and deleting…")}</p>
    {:else if panel.lastDelete}
      <p class="progress" role="status">
        {t("Deleted. Backup:")}
        <span class="path"
          >{panel.lastDelete.backup_dir === "your browser's downloads"
            ? t(panel.lastDelete.backup_dir)
            : panel.lastDelete.backup_dir}</span
        >
      </p>
    {/if}
    {#if !connected}
      <p class="hint">{t("Connect a meter to list its offline records.")}</p>
    {:else if rows.length === 0}
      <p class="hint">
        {panel.loading
          ? t("Reading the record list…")
          : panel.error
            ? ""
            : t("No records on the meter.")}
      </p>
    {:else}
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">{t("Name")}</th>
              <th scope="col">{t("Interval")}</th>
              <th scope="col">{t("Points")}</th>
              <th scope="col">{t("Duration")}</th>
              <th scope="col">{t("Charge")}</th>
              <th scope="col">{t("Energy")}</th>
              <th scope="col">{t("Offset")}</th>
              <th scope="col"><span class="sr-only">{t("Actions")}</span></th>
            </tr>
          </thead>
          <tbody>
            {#each rows as row (row.index)}
              <tr>
                <td>{row.index}</td>
                <td class="name">{row.name}</td>
                <td>{row.interval}</td>
                <td>{row.points}</td>
                <td>{row.duration}</td>
                <td>{row.charge}</td>
                <td>{row.energy}</td>
                <td class="offset">{row.offset}</td>
                <td class="row-actions">
                  {#if !row.downloadable}
                    <span class="muted">{t("empty")}</span>
                  {:else}
                    {#if panel.isDownloaded(row.index)}
                      <span class="done">{t("Downloaded")}</span>
                    {:else if panel.downloading === row.index}
                      <span class="muted">{t("Downloading…")}</span>
                    {:else}
                      <DesktopOnly available={features.recordDownload} label={t("Download")}>
                        <button
                          type="button"
                          onclick={() => void panel.download(row.index)}
                          disabled={busy}
                          aria-label={t("Download {0}", row.name)}>{t("Download")}</button
                        >
                      </DesktopOnly>
                    {/if}
                    <button
                      type="button"
                      onclick={() => void panel.open(row.index)}
                      disabled={busy && !panel.isDownloaded(row.index)}
                      aria-label={t("Open {0}", row.name)}>{t("Open")}</button
                    >
                  {/if}
                  <DesktopOnly available={features.recordDelete} label={t("Delete")}>
                    <button
                      type="button"
                      onclick={() => (confirming = { index: row.index, name: row.name })}
                      disabled={busy}>{t("Delete")}</button
                    >
                  </DesktopOnly>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}
    {#if confirming !== null}
      <RecordDeleteDialog
        name={confirming === "all" ? null : confirming.name}
        {target}
        onCancel={() => (confirming = null)}
        onConfirm={confirmDelete}
      />
    {/if}
  </section>
{/if}

<style>
  section {
    display: grid;
    align-content: start;
    gap: 0.75rem;
    min-width: 0;
  }
  .head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }
  h2 {
    margin: 0;
    font-size: 1rem;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }
  p {
    margin: 0;
    font-size: 0.875rem;
  }
  .hint,
  .muted {
    color: var(--muted);
  }
  .error {
    color: var(--danger);
  }
  .progress {
    font-size: 0.875rem;
    font-variant-numeric: tabular-nums;
  }
  .table-wrap {
    overflow-x: auto;
    /* Holds the absolute `.sr-only` headers: without it they escape the scroll box and
       widen the page. */
    position: relative;
  }
  table {
    border-collapse: collapse;
    font-size: 0.85rem;
    font-variant-numeric: tabular-nums;
  }
  .table-wrap table {
    width: 100%;
  }
  th,
  td {
    text-align: left;
    padding: 0.3rem 0.6rem;
    border-bottom: 1px solid var(--border);
    white-space: nowrap;
  }
  th {
    color: var(--muted);
    font-weight: 600;
  }
  .name {
    font-weight: 600;
  }
  .path {
    font-family: ui-monospace, monospace;
    overflow-wrap: anywhere;
  }
  .offset {
    font-family: ui-monospace, monospace;
  }
  .row-actions {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .done {
    color: var(--text);
  }
  .totals {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1.5rem;
    margin: 0;
    font-size: 0.875rem;
  }
  .totals dt {
    color: var(--muted);
  }
  .totals dd {
    margin: 0;
    font-variant-numeric: tabular-nums;
  }
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }
</style>
