<script lang="ts">
  import { t, tc } from "../i18n/index.svelte";
  import type { ChartExtras, MarkKind } from "../chartExtras";
  import { CHART_SERIES } from "../chartSeries";
  import {
    IBUS_PRESETS,
    VBUS_PRESETS,
    lowContrastWarning,
    resetSeriesLook,
    seriesLooks,
    setSeriesLook,
    type ChartStyle,
  } from "../chartStyle";
  import type { ResolvedTheme } from "../theme";
  import InfoButton from "./InfoButton.svelte";
  import MarkOptions from "./MarkOptions.svelte";

  /**
   * The "Chart options" group (FR AXHK2T) of the live chart and of an opened recording.
   * E.D., the sub-chart and the axis ranges are offered only where their handler is given.
   */
  let {
    extras,
    onRuler,
    onMarks,
    onEd,
    onSubChart,
    onReverseCurrent,
    style,
    onStyle,
    theme = "light",
  }: {
    extras: ChartExtras;
    onRuler: () => void;
    onMarks: (marks: MarkKind, step: number) => void;
    onEd?: () => void;
    onSubChart?: () => void;
    onReverseCurrent: () => void;
    /** The chart's appearance settings (FR AXHK2V) and their change handler. */
    style?: ChartStyle;
    onStyle?: (style: ChartStyle) => void;
    /** The theme whose colours a series not yet styled shows. */
    theme?: ResolvedTheme;
  } = $props();

  const looks = $derived(style ? seriesLooks(theme, style) : []);

  /** Each chart has its own selects. */
  const uid = $props.id();
</script>

<div class="chart-options" role="group" aria-label={t("Chart options")}>
  <span class="extra-option">
    <button
      type="button"
      class:primary={extras.ruler}
      aria-pressed={extras.ruler}
      title={t("Two cursors, T1 and T2, and the time, charge, energy and averages between them")}
      onclick={onRuler}>{t("Ruler")}</button
    >
    <InfoButton key="section.ruler" />
  </span>
  <MarkOptions marks={extras.marks} step={extras.markStep} onChange={onMarks} />
  {#if onEd}
    <span class="extra-option">
      <button
        type="button"
        class:primary={extras.ed}
        aria-pressed={extras.ed}
        title={t("The energy share: energy so far as a percentage of the session's")}
        onclick={onEd}>{tc("chart", "E.D.")}</button
      >
      <InfoButton key="section.ed" />
    </span>
  {/if}
  {#if onSubChart}
    <span class="extra-option">
      <button
        type="button"
        class:primary={extras.subChart}
        aria-pressed={extras.subChart}
        title={t("A second plot under this one, with its own series, on the same time range")}
        onclick={onSubChart}>{t("Sub-chart")}</button
      >
      <InfoButton key="section.subChart" />
    </span>
  {/if}
  <button
    type="button"
    class:primary={extras.reverseCurrent}
    aria-pressed={extras.reverseCurrent}
    title={t(
      "Draws the current axis upside down; the readings, statistics and exports keep their sign",
    )}
    onclick={onReverseCurrent}>{t("Reverse current")}</button
  >
  {#if style && onStyle}
    <span class="range-option">
      <label for="{uid}-vbus-range">{t("VBUS range")}</label>
      <select
        id="{uid}-vbus-range"
        value={style.vbusRange}
        onchange={(e) => onStyle({ ...style, vbusRange: e.currentTarget.value })}
      >
        {#each VBUS_PRESETS as p (p.id)}
          <option value={p.id}>{t(p.label)}</option>
        {/each}
      </select>
    </span>
    <span class="range-option">
      <label for="{uid}-ibus-range">{t("IBUS range")}</label>
      <select
        id="{uid}-ibus-range"
        value={style.ibusRange}
        onchange={(e) => onStyle({ ...style, ibusRange: e.currentTarget.value })}
      >
        {#each IBUS_PRESETS as p (p.id)}
          <option value={p.id}>{t(p.label)}</option>
        {/each}
      </select>
    </span>
    <span class="range-option">
      <label for="{uid}-title">{t("Chart title")}</label>
      <input
        id="{uid}-title"
        type="text"
        value={style.title}
        oninput={(e) => onStyle({ ...style, title: e.currentTarget.value })}
      />
    </span>
    <div class="series-style" role="group" aria-label={t("Series style")}>
      {#each CHART_SERIES as s, i (s.key)}
        {@const look = looks[i]}
        <span class="series-look">
          <span aria-hidden="true">{t(s.label)}</span>
          <input
            type="color"
            aria-label={t("{0} colour", t(s.label))}
            value={look?.color}
            oninput={(e) => onStyle(setSeriesLook(style, s.key, { color: e.currentTarget.value }))}
          />
          <label>
            {t("width")}
            <input
              type="number"
              aria-label={t("{0} width", t(s.label))}
              min="0.5"
              max="8"
              step="0.5"
              value={look?.width}
              onchange={(e) => {
                const width = Number(e.currentTarget.value);
                if (Number.isFinite(width) && width > 0) {
                  onStyle(setSeriesLook(style, s.key, { width }));
                }
              }}
            />
          </label>
          <label>
            {t("transparency")}
            <input
              type="number"
              aria-label={t("{0} transparency", t(s.label))}
              min="0"
              max="90"
              step="5"
              value={Math.round((1 - (look?.opacity ?? 1)) * 100)}
              onchange={(e) => {
                const pct = Number(e.currentTarget.value);
                if (Number.isFinite(pct)) {
                  const t = Math.min(90, Math.max(0, pct));
                  onStyle(setSeriesLook(style, s.key, { opacity: 1 - t / 100 }));
                }
              }}
            />
            %
          </label>
          <button type="button" onclick={() => onStyle(resetSeriesLook(style, s.key))}
            >{t("Reset {0} style", t(s.label))}</button
          >
          {#if look}
            {@const warning = lowContrastWarning(look.color, theme)}
            {#if warning}
              <span class="contrast-warning" role="status">{t(s.label)}: {warning}</span>
            {/if}
          {/if}
        </span>
      {/each}
    </div>
  {/if}
</div>

<style>
  .chart-options {
    display: flex;
    /* Each control keeps its (i) close; the next group starts 16 px away (AC-EWQ6FQ.3). */
    gap: 0.25rem 1rem;
    flex-wrap: wrap;
  }
  .series-style {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem 0.75rem;
    flex-basis: 100%;
  }
  .series-look {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    /* On a narrow window the row wraps inside the panel instead of running past it (AC-EWQ6FQ.8). */
    flex-wrap: wrap;
    max-width: 100%;
    min-width: 0;
  }
  .contrast-warning {
    color: var(--danger);
    font-size: 0.85em;
  }
  .series-look input[type="number"] {
    width: 4rem;
  }
  .range-option,
  .extra-option {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
  }
</style>
