<script lang="ts">
  import { t, tc, translateMessage } from "../i18n/index.svelte";
  import { features } from "../backend";
  import DesktopOnly from "./DesktopOnly.svelte";
  import InfoButton from "./InfoButton.svelte";
  import Term from "./Term.svelte";
  import { onMount, type Snippet } from "svelte";
  import type { TriggerLimits, TriggerOffer, TriggerProtocol } from "../backend";
  import {
    LEGACY_FIXED_VOLTS,
    QC3_RANGE,
    clampToLimits,
    cableVendorText,
    detectionChecks,
    hexId,
    isFixedVoltProtocol,
    isLimitsProtocol,
    limitsRequest,
    type TriggerPanel,
  } from "../trigger.svelte";
  import type { PdConsole } from "../console.svelte";
  import HintText from "./HintText.svelte";
  import PdConsoleView from "./PdConsoleView.svelte";
  import TriggerConfirmDialog from "./TriggerConfirmDialog.svelte";

  /**
   * The trigger view (FR DGSQ6S): Detect, the detection result, and one section per
   * protocol, with the protocols the charger does not support marked as such.
   */
  let {
    panel,
    connected,
    pdConsole,
  }: {
    panel: TriggerPanel;
    /** A meter (or the demo device) is connected and streaming. */
    connected: boolean;
    /** The PD message builder and raw console (FR DGSQ6T); shown while a session is open. */
    pdConsole?: PdConsole;
  } = $props();

  // A reloaded page starts unarmed; an armed backend says so here.
  onMount(() => void panel.refreshArmed());

  // With no session the Cable card shows what a PD capture holds, if anything.
  $effect(() => {
    void connected;
    if (!panel.sessionOpen) void panel.loadCaptureCable();
  });

  /** No session, and none on its way. */
  const noSession = $derived(!panel.sessionOpen && !panel.detecting);

  const reason = $derived(
    connected ? null : t("Connect a meter to detect the charger's protocols."),
  );

  /** The firmware reports likely charge modes from D+/D−, separately from protocol detection. */
  function detectionHint(hint: string): string {
    const match = /^hint: (.+) (\(D\+ .+\))$/.exec(hint);
    return match?.[1] && match[2] ? t("hint: {0} {1}", t(match[1]), match[2]) : hint;
  }

  /** `9 V` or `3.3 V`, from millivolts. */
  function volts(mv: number): string {
    return `${Number((mv / 1000).toFixed(2))} V`;
  }

  /** `3 A` from milliamps, or null. */
  function amps(ma: number | null): string | null {
    return ma === null ? null : `${Number((ma / 1000).toFixed(2))} A`;
  }

  function offerLabel(o: TriggerOffer): string {
    const current = amps(o.max_current_ma);
    return current === null ? volts(o.max_voltage_mv) : `${volts(o.max_voltage_mv)} ${current}`;
  }

  /** A PPS / AVS offer, shown as a slider. */
  function isRange(o: TriggerOffer): boolean {
    return o.kind === "pps" || o.kind === "spr-avs" || o.kind === "epr-avs";
  }

  function rangeName(o: TriggerOffer): string {
    return o.kind === "pps" ? "PPS" : o.kind === "epr-avs" ? "EPR AVS" : "SPR AVS";
  }

  /** PPS moves in 20 mV steps, AVS in 100 mV steps. */
  function rangeStep(o: TriggerOffer): number {
    return o.kind === "pps" ? 20 : 100;
  }

  /** The current a range request asks for, mA: the offer's, or its power at `mv`. */
  function rangeCurrent(o: TriggerOffer, mv: number): number | null {
    if (o.max_current_ma !== null) return o.max_current_ma;
    if (o.max_power_mw !== null && mv > 0) return Math.floor((o.max_power_mw * 1000) / mv);
    return null;
  }

  /** The slider value of each range offer, mV, by position. */
  let rangeMv = $state<Record<number, number>>({});

  /** The slider's value, kept inside the offer's range (a new detection or
   *  charger can shrink it). */
  function sliderMv(o: TriggerOffer): number {
    const mv = rangeMv[o.position] ?? o.min_voltage_mv;
    return Math.min(o.max_voltage_mv, Math.max(o.min_voltage_mv, mv));
  }

  /** The QC 3.0 slider's value, mV. */
  let qc3Mv = $state<number>(QC3_RANGE.minMv);

  /** The voltage and current slider values of each limits block, by key. */
  let limitsMv = $state<Record<string, number>>({});
  let limitsMa = $state<Record<string, number>>({});

  function limitsKey(p: TriggerProtocol, l: TriggerLimits, i: number): string {
    // The position is part of the key, so two blocks with one number never clash.
    return `${p}-${i}-${l.index ?? "n"}`;
  }

  // A new detection starts every control afresh: stale values from another
  // charger or an earlier list are never reused.
  $effect(() => {
    void panel.detection;
    rangeMv = {};
    qc3Mv = QC3_RANGE.minMv;
    limitsMv = {};
    limitsMa = {};
  });

  /** Offer and protocol presses: off while Detect runs or once the meter fell out of step. */
  const pressesOff = $derived(panel.requestsDisabled || panel.detecting);

  /** Request controls work only in an open session, not while a confirmation is
   *  waiting, not while Detect runs, and not once the meter fell out of step (until
   *  the session is reopened). */
  const requestsOff = $derived(!panel.sessionOpen || panel.pending !== null || pressesOff);

  /** PD not entered yet: the markup writes this reason, so PD can be a term. */
  const NEEDS_PD = Symbol("needs-pd");
  /** Why Read cable is off, shown in the Cable card and as the button's description. */
  const cableReason = $derived<string | typeof NEEDS_PD | null>(
    noSession
      ? t("Press Detect to read the cable.")
      : panel.detecting
        ? t("Detect is running; read the cable once it ends.")
        : panel.chargerGone
          ? t("No charger to ask: press Detect to read the cable.")
          : !panel.pdEntered
            ? NEEDS_PD
            : null,
  );

  /** `SCP` or `UFCS #2`: the name of a limits block. */
  function limitsName(title: string, l: TriggerLimits): string {
    return l.index === null ? title : `${title} #${l.index}`;
  }

  /** The block's slider values, clamped to its limits (and power). */
  function limitsValue(key: string, l: TriggerLimits): { voltage_mv: number; current_ma: number } {
    return clampToLimits(l, limitsMv[key] ?? l.min_voltage_mv, limitsMa[key] ?? l.max_current_ma);
  }

  /** One slider row: its label, the range input, the value it reads out and,
   *  optionally, the button that requests it. */
  interface SliderProps {
    id: string;
    label: string;
    min: number;
    max: number;
    step: number;
    value: number;
    /** The read-out (and `aria-valuetext`) of the value. */
    text: string | null;
    onvalue: (value: number) => void;
    request?: { label: string; onclick: () => void };
    /** A PPS / AVS offer: its name at the start of `label` is drawn as terms. */
    offer?: TriggerOffer;
    /** The QC 3.0 slider: its name at the start of `label` is drawn as a term. */
    qc3?: boolean;
  }

  const SUPPORT_TEXT: Record<string, string> = {
    supported: "Supported",
    "not-supported": "Not supported",
    unknown: "Unknown",
  };
</script>

{#snippet slider(p: SliderProps)}
  <label for={p.id}
    >{#if p.offer}{@render rangeTerms(p.offer)}{p.label.slice(
        rangeName(p.offer).length,
      )}{:else if p.qc3}<Term key="term.qc">QC 3.0</Term>{p.label.slice(
        "QC 3.0".length,
      )}{:else}{p.label}{/if}</label
  >
  <div class="range-row">
    <input
      id={p.id}
      type="range"
      min={p.min}
      max={p.max}
      step={p.step}
      value={p.value}
      aria-valuetext={p.text}
      oninput={(e) => p.onvalue(Number((e.currentTarget as HTMLInputElement).value))}
    />
    <output for={p.id}>{p.text}</output>
    {#if p.request}
      {@const r = p.request}
      <button
        type="button"
        disabled={pressesOff}
        aria-disabled={panel.requesting}
        onclick={r.onclick}>{r.label}</button
      >
    {/if}
  </div>
{/snippet}

<!-- The name of a PPS / AVS offer, its abbreviations as terms (FR CW66T1). -->
{#snippet rangeTerms(o: TriggerOffer)}
  {#if o.kind === "pps"}<Term key="term.pps">PPS</Term>{:else if o.kind === "epr-avs"}<Term
      key="term.epr">EPR</Term
    >
    <Term key="term.avs">AVS</Term>{:else}<Term key="term.spr">SPR</Term>
    <Term key="term.avs">AVS</Term>{/if}
{/snippet}

{#snippet cableFact(id: string, label: string | Snippet, value: string)}
  <dt id="trigger-cable-{id}">
    {#if typeof label === "string"}{t(label)}{:else}{@render label()}{/if}
  </dt>
  <dd aria-labelledby="trigger-cable-{id}">{value}</dd>
{/snippet}

<div class="trigger">
  <div class="toolbar" role="toolbar" aria-label={t("Trigger")}>
    <InfoButton key="section.trigger" />
    <DesktopOnly available={features.trigger} label="Detect">
      <button
        type="button"
        class="primary"
        disabled={!connected || panel.detecting}
        aria-describedby={reason ? "trigger-reason" : undefined}
        onclick={() => void panel.detect()}>{t("Detect")}</button
      >
    </DesktopOnly>
    {#if panel.showBackTo5v}
      <button type="button" disabled={panel.detecting} onclick={() => void panel.backTo5v()}
        >{t("Back to 5 V")}</button
      >
    {/if}
    {#if reason}
      <p id="trigger-reason" class="reason">{reason}</p>
    {:else if panel.detecting}
      <p class="reason" aria-live="polite">{t("Detecting…")}</p>
    {/if}
    <!-- Always there, with its room kept: live regions announce a change, and nothing moves. -->
    <p class="reason requesting" aria-live="polite">{panel.requesting ? t("Requesting…") : ""}</p>
  </div>

  <p class="reason">
    {t(
      "Keep the meter's output empty: detection lets the meter probe protocols, which can briefly raise",
    )}
    <Term key="term.vbus">VBUS</Term>
    {t("above 5 V on some chargers.")}
  </p>

  {#if noSession}
    <p class="reason">{t("Press Detect to see what the charger offers.")}</p>
  {/if}
  {#if panel.chargerGone}
    <p class="armed" role="status">{t("The charger went away. Press Detect.")}</p>
  {/if}
  {#if panel.armed}
    <p class="armed" role="status">
      {t("Not asking up to 20 V")}
      <button type="button" onclick={() => void panel.clearArmed()}>{tc("trigger", "Clear")}</button
      >
    </p>
  {/if}

  {#if panel.error}
    <p class="error" role="alert">
      {translateMessage(panel.error.message)}
      <HintText hint={panel.error.hint} />
    </p>
  {/if}

  <section class="card" aria-labelledby="trigger-detection-title">
    <h2 id="trigger-detection-title">{t("Detection")}</h2>
    {#if panel.detection}
      <dl class="facts">
        {#each detectionChecks(panel.detection) as check (check.label)}
          <dt>
            {#if check.label === "BC1.2"}<Term key="term.bc12">BC1.2</Term>{:else}{check.label}{/if}
          </dt>
          <dd>{t(check.text)}</dd>
        {/each}
      </dl>
      {#if panel.detection.entries.length > 0}
        <ul class="entries">
          {#each panel.detection.entries as entry, i (i)}
            <li>
              <span class="name">{entry.name}</span>
              {t(SUPPORT_TEXT[entry.support] ?? entry.support)}
              {#if entry.vbus_mv !== null}<span class="muted">{volts(entry.vbus_mv)}</span>{/if}
            </li>
          {/each}
        </ul>
      {/if}
      {#if !panel.detection.complete}
        <p class="muted">{t("The automatic list ended early (stalled or cut off).")}</p>
      {/if}
      {#if panel.detection.hint}
        <p class="muted" data-glossary-plain>{detectionHint(panel.detection.hint)}</p>
      {/if}
    {:else}
      <p class="muted">{t("Not detected yet.")}</p>
    {/if}
  </section>

  <div class="sections">
    {#each panel.sections as s (s.protocol)}
      <section class="card" aria-labelledby="trigger-{s.protocol}-title">
        <h2 id="trigger-{s.protocol}-title">
          {#if s.protocol === "qc"}<Term key="term.qc">{s.title}</Term
            >{:else if s.protocol === "ufcs"}<Term key="term.ufcs">{s.title}</Term
            >{:else if s.protocol === "afc" || s.protocol === "fcp" || s.protocol === "scp"}<Term
              key="term.afcFcpScp">{s.title}</Term
            >{:else if s.protocol === "vfcp"}<Term key="term.vfcp">{s.title}</Term
            >{:else if s.protocol === "tfcp"}<Term key="term.tfcp">{s.title}</Term
            >{:else if s.protocol === "sfcp"}<Term key="term.sfcp">{s.title}</Term
            >{:else if s.protocol === "pd"}<Term key="term.pd">{s.title}</Term>{:else}{s.title}{/if}
        </h2>
        {#if s.state === "pending"}
          <p class="muted">{t("Not listed yet.")}</p>
        {:else if s.state === "not-supported"}
          <p class="muted">{t("Not supported by this charger.")}</p>
        {:else if s.section}
          {#if s.section.offers.length > 0}
            <div class="offers">
              {#each s.section.offers.filter((o) => o.kind === "fixed") as o (o.position)}
                <button
                  type="button"
                  disabled={pressesOff}
                  aria-disabled={panel.requesting}
                  onclick={() =>
                    void panel.ask({
                      protocol: "pd",
                      position: o.position,
                      voltage_mv: null,
                      current_ma: null,
                    })}>{offerLabel(o)}</button
                >
              {/each}
            </div>
          {/if}
          {#each s.section.offers.filter(isRange) as o (o.position)}
            {@const mv = sliderMv(o)}
            <div class="range">
              {@render slider({
                id: `trigger-range-${o.position}`,
                label: `${rangeName(o)} #${o.position}, ${volts(o.min_voltage_mv)}–${volts(o.max_voltage_mv)}`,
                offer: o,
                min: o.min_voltage_mv,
                max: o.max_voltage_mv,
                step: rangeStep(o),
                value: mv,
                text: volts(mv),
                onvalue: (v) => (rangeMv[o.position] = v),
                request: {
                  label: t("Request {0} {1}", rangeName(o), volts(mv)),
                  onclick: () =>
                    void panel.ask({
                      protocol: "pd",
                      position: o.position,
                      voltage_mv: mv,
                      current_ma: rangeCurrent(o, mv),
                    }),
                },
              })}
            </div>
          {/each}
          {#if s.section.settings}
            <h3><Term key="term.pd">PD</Term> {t("emulation")}</h3>
            <dl class="facts">
              <dt>{t("Type")}</dt>
              <dd>{t(s.section.settings.pd_type)}</dd>
              <dt><Term key="term.emarker">E-marker</Term></dt>
              <dd>{t(s.section.settings.emarker)}</dd>
              <dt>{t("Sink")}</dt>
              <dd>{t(s.section.settings.sink)}</dd>
            </dl>
          {/if}
          {#if isFixedVoltProtocol(s.protocol)}
            {@const p = s.protocol}
            <div class="offers" role="group" aria-label={t("{0} voltages", s.title)}>
              {#each LEGACY_FIXED_VOLTS[p] as v (v)}
                <button
                  type="button"
                  disabled={requestsOff}
                  aria-disabled={panel.requesting}
                  onclick={() => void panel.ask({ protocol: p, volts: v })}>{v} V</button
                >
              {/each}
            </div>
          {/if}
          {#if s.protocol === "qc"}
            <div class="range">
              {@render slider({
                id: "trigger-qc3",
                qc3: true,
                label: `QC 3.0, ${volts(QC3_RANGE.minMv)}–${volts(QC3_RANGE.maxMv)}`,
                min: QC3_RANGE.minMv,
                max: QC3_RANGE.maxMv,
                step: QC3_RANGE.stepMv,
                value: qc3Mv,
                text: volts(qc3Mv),
                onvalue: (v) => (qc3Mv = v),
                request: {
                  label: t("Request {0} {1}", "QC 3.0", volts(qc3Mv)),
                  onclick: () => void panel.ask({ protocol: "qc3", voltage_mv: qc3Mv }),
                },
              })}
            </div>
          {/if}
          {#if isLimitsProtocol(s.protocol)}
            {@const p = s.protocol}
            {#each s.section.limits as l, i (limitsKey(p, l, i))}
              {@const key = limitsKey(p, l, i)}
              {@const name = limitsName(s.title, l)}
              {@const value = limitsValue(key, l)}
              {@const id = `trigger-${key}`}
              <div class="range">
                {@render slider({
                  id: `${id}-v`,
                  label: t(
                    "{0} voltage, {1}–{2}",
                    name,
                    volts(l.min_voltage_mv),
                    volts(l.max_voltage_mv),
                  ),
                  min: l.min_voltage_mv,
                  max: l.max_voltage_mv,
                  step: 10,
                  value: value.voltage_mv,
                  text: volts(value.voltage_mv),
                  onvalue: (v) => (limitsMv[key] = v),
                })}
                {@render slider({
                  id: `${id}-c`,
                  label: t(
                    "{0} current, {1}–{2}{3}",
                    name,
                    amps(l.min_current_ma) ?? "—",
                    amps(l.max_current_ma) ?? "—",
                    l.max_power_mw === null
                      ? ""
                      : t(", up to {0} W", Number((l.max_power_mw / 1000).toFixed(1))),
                  ),
                  min: l.min_current_ma,
                  max: l.max_current_ma,
                  step: 10,
                  value: value.current_ma,
                  text: amps(value.current_ma),
                  // Stored clamped, so the thumb stays where the request is.
                  onvalue: (v) =>
                    (limitsMa[key] = clampToLimits(l, value.voltage_mv, v).current_ma),
                })}
                <button
                  type="button"
                  disabled={requestsOff || (p === "ufcs" && l.index === null)}
                  aria-disabled={panel.requesting}
                  title={p === "ufcs" && l.index === null
                    ? t("This UFCS capability has no number, so it cannot be requested.")
                    : undefined}
                  onclick={() =>
                    void panel.ask(limitsRequest(p, l, value.voltage_mv, value.current_ma))}
                  >{t(
                    "Request {0} {1} {2}",
                    name,
                    volts(value.voltage_mv),
                    amps(value.current_ma) ?? "—",
                  )}</button
                >
              </div>
            {/each}
          {/if}
          <p class="muted">{t("Supported.")}</p>
        {/if}
      </section>
    {/each}
  </div>

  <section class="card" aria-labelledby="trigger-result-title">
    <h2 id="trigger-result-title">{t("Request result")}</h2>
    {#if panel.reply}
      <dl class="facts">
        <dt>{t("Command")}</dt>
        <dd>
          <code
            >{panel.reply.command === "Back to 5 V" ? t("Back to 5 V") : panel.reply.command}</code
          >
        </dd>
        {#if panel.requestedMv !== null}
          <dt>{t("Requested")}</dt>
          <dd>
            {volts(panel.requestedMv)}{#if panel.reply.requested_ma !== null}, {amps(
                panel.reply.requested_ma,
              )}{/if}
          </dd>
        {/if}
        {#if panel.reply.delivered_mv !== null}
          <dt>{t("Delivered")}</dt>
          <dd>
            {volts(panel.reply.delivered_mv)}{#if panel.reply.delivered_ma !== null}, {amps(
                panel.reply.delivered_ma,
              )}{/if}
          </dd>
        {/if}
        {#if panel.reply.reply !== null}
          <dt>{t("Reply")}</dt>
          <dd>{panel.reply.reply}</dd>
        {/if}
      </dl>
    {:else if panel.requestFailure}
      <p class="error">
        {t("Request failed: {0}", translateMessage(panel.requestFailure.message))}
        <HintText hint={panel.requestFailure.hint} />
      </p>
    {:else}
      <p class="muted">{t("No request yet.")}</p>
    {/if}
    <p class="live">
      <span id="trigger-live-vbus-label"
        >{t("Live")} <Term key="term.vbus">{tc("readout", "VBUS")}</Term></span
      >
      <output aria-labelledby="trigger-live-vbus-label"
        >{panel.vbusV === null ? "—" : `${panel.vbusV.toFixed(2)} V`}</output
      >
    </p>
    {#if panel.deviation}
      <p class="warning" role="status">{t("VBUS differs from the request by more than 5 %.")}</p>
    {/if}
  </section>

  <section class="card" aria-labelledby="trigger-cable-title">
    <div class="titled">
      <h2 id="trigger-cable-title">{t("Cable")}</h2>
      <InfoButton key="section.cable" />
    </div>
    <div class="offers">
      <button
        type="button"
        disabled={requestsOff || panel.cableBusy || panel.chargerGone || !panel.pdEntered}
        aria-describedby={cableReason ? "trigger-cable-reason" : undefined}
        onclick={() => void panel.readCable()}>{t("Read cable")}</button
      >
    </div>
    {#if cableReason}
      <p id="trigger-cable-reason" class="muted">
        {#if cableReason === NEEDS_PD}{t("Reading the cable needs")}
          <Term key="term.pd">PD</Term>
          {t("entered: press a USB PD offer first.")}{:else}{cableReason}{/if}
      </p>
    {/if}
    {#if panel.cableBusy}
      <p class="muted" aria-live="polite">{t("Reading the cable…")}</p>
    {/if}
    {#if panel.cable}
      {@const c = panel.cable.cable}
      {#snippet vidLabel()}<Term key="term.vidPid">VID</Term>{/snippet}
      {#snippet pidLabel()}<Term key="term.vidPid">PID</Term>{/snippet}
      {#snippet eprLabel()}<Term key="term.epr">EPR</Term>{/snippet}
      <dl class="facts">
        {@render cableFact("vendor", "Vendor", cableVendorText(c))}
        {@render cableFact("vid", vidLabel, hexId(c.vid))}
        {@render cableFact("pid", pidLabel, c.pid === null ? "—" : hexId(c.pid))}
        {@render cableFact("current", "Maximum current", amps(c.max_current_ma) ?? "—")}
        {@render cableFact(
          "voltage",
          "Maximum voltage",
          c.max_voltage_v === null ? "—" : `${c.max_voltage_v} V`,
        )}
        {@render cableFact("speed", "USB speed", c.speed ?? "—")}
        {@render cableFact("type", "Type", c.active ? t("Active") : t("Passive"))}
        {@render cableFact("epr", eprLabel, c.epr_capable ? t("Yes") : t("No"))}
      </dl>
      {#if panel.cable.source === "capture"}
        <p class="muted">{t("Seen in the capture.")}</p>
      {/if}
    {:else if panel.cableError}
      <p class="error">
        {translateMessage(panel.cableError.message)}
        <HintText hint={panel.cableError.hint} />
      </p>
    {:else if panel.cableNoAnswer}
      <!-- prettier-ignore -->
      <p>
        {t("No answer. The cable may have no")} <Term key="term.emarker">e-marker</Term>{t(". A cable answers only the port that powers it (")}<Term key="term.vconn">VCONN</Term>{t("). In this wiring the meter may not be the VCONN source.")}
      </p>
    {:else}
      <p class="muted">{t("Not read yet.")}</p>
    {/if}
  </section>

  {#if pdConsole && panel.sessionOpen}
    <PdConsoleView {pdConsole} held={panel.detecting} />
  {/if}

  {#if panel.pending}
    <TriggerConfirmDialog
      voltageMv={panel.pending.voltageMv}
      text={panel.pending.text}
      rememberable={panel.pending.rememberable}
      bind:remember={panel.remember}
      onCancel={() => panel.cancel()}
      onConfirm={() => void panel.confirm()}
    />
  {/if}
</div>

<style>
  .trigger {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    padding: 1rem;
  }
  .toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }
  .reason,
  .muted {
    margin: 0;
    color: var(--muted);
    font-size: 0.875rem;
  }
  .requesting {
    min-width: 6.5em;
    min-height: 1lh;
    white-space: nowrap;
  }
  /* Not `disabled`: a keyboard press keeps its focus, and the panel ignores the press. */
  button[aria-disabled="true"] {
    opacity: 0.6;
    cursor: progress;
  }
  .error {
    margin: 0;
  }
  .armed {
    margin: 0;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    font-weight: 600;
  }
  .live {
    margin: 0;
    display: flex;
    gap: 0.5rem;
    align-items: baseline;
  }
  .live output {
    font-variant-numeric: tabular-nums;
    font-weight: 600;
  }
  .warning {
    margin: 0;
    font-weight: 600;
  }
  .sections {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
    gap: 1rem;
  }
  .card {
    border: 1px solid var(--border);
    border-radius: 0.5rem;
    background: var(--surface);
    padding: 0.75rem 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  h2 {
    margin: 0;
    font-size: 1rem;
  }
  h3 {
    margin: 0;
    font-size: 0.875rem;
  }
  .range {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    font-size: 0.875rem;
  }
  .range-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }
  .range-row input {
    flex: 1 1 8rem;
  }
  .facts {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 0.25rem 1rem;
    margin: 0;
  }
  .facts dd {
    margin: 0;
  }
  /* A term on a label row is a target of its own: keep it 24 px tall (WCAG 2.5.8),
     so the VID and PID rows' terms do not crowd each other (FR 62VEDM). */
  .facts dt :global(.term) {
    display: inline-block;
    min-block-size: 24px;
    line-height: 24px;
  }
  .entries {
    margin: 0;
    padding-left: 1.25rem;
    font-size: 0.875rem;
  }
  .name {
    font-weight: 600;
  }
  .offers {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
</style>
