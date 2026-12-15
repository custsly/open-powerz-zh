<script lang="ts">
  import { t, tc, translateMessage } from "../i18n/index.svelte";
  import { untrack } from "svelte";
  import { features } from "../backend";
  import { BUILTIN_LOGOS, type StartupLogoState } from "../logo.svelte";
  import DesktopOnly from "./DesktopOnly.svelte";
  import LogoConfirmDialog from "./LogoConfirmDialog.svelte";

  let {
    logo,
    target,
  }: {
    logo: StartupLogoState;
    /** Who a logo write goes to, named in its confirm (AC-NWGY72.5). */
    target: string;
  } = $props();

  /** The settings check runs while the view is open (FR QG6RNY). */
  $effect(() => {
    untrack(() => logo.startChecking());
    return () => logo.stopChecking();
  });

  /** What the finished write did, in words. */
  const writtenLabel = $derived(
    logo.action === "remove"
      ? t("Logo removed: read-back verified.")
      : t("Logo uploaded: read-back verified."),
  );

  let canvas = $state<HTMLCanvasElement | null>(null);

  let storedCanvas = $state<HTMLCanvasElement | null>(null);

  /** Draws base64 RGBA8888 `rgba` of `width × height` onto `target` 1:1, so it shows at
   * its real pixel size. */
  function drawRgba(
    target: HTMLCanvasElement | null,
    rgba: string,
    width: number,
    height: number,
  ): void {
    const ctx = target?.getContext("2d");
    if (!ctx) return;
    const raw = atob(rgba);
    const px = new Uint8ClampedArray(width * height * 4);
    for (let i = 0; i < px.length && i < raw.length; i++) px[i] = raw.charCodeAt(i);
    ctx.putImageData(new ImageData(px, width, height), 0, 0);
  }

  /** Draws the preview: the logo exactly as it would be written. */
  $effect(() => {
    const p = logo.preview;
    if (p) drawRgba(canvas, p.rgba, p.width, p.height);
  });

  /** Draws the stored logo, as read back from the meter. */
  $effect(() => {
    const a = logo.area;
    if (a && a.image !== null && a.width !== null && a.height !== null)
      drawRgba(storedCanvas, a.image, a.width, a.height);
  });

  /** What the meter's logo area holds, in words. */
  const areaLabel = $derived.by(() => {
    const a = logo.area;
    if (a === null) return null;
    if (a.status === "empty") return t("The meter holds no logo (empty).");
    if (a.status === "unrecognised")
      return t("The meter's logo area holds something unrecognised.");
    const mode = a.mode === "alpha" ? t("transparent") : t("opaque");
    return t("The meter holds a {0} × {1} logo ({2}).", a.width ?? "—", a.height ?? "—", mode);
  });

  /** What the running write is doing, in words. */
  const progressLabel = $derived.by(() => {
    const p = logo.progress;
    if (p === null) return t("Starting the write…");
    return p.step === "chunks"
      ? t("Writing chunk {0} of {1}", p.done, p.total)
      : t("Read-back {0} of {1}", p.done, p.total);
  });

  /** The running read's chunks done of the total, in words (FR CJ3QCD). */
  const readProgressLabel = $derived.by(() => {
    const p = logo.readProgress;
    return p === null ? null : t("Reading chunk {0} of {1}", p.done, p.total);
  });

  function bytes(n: number): string {
    return t("{0} bytes", n.toLocaleString("en-US"));
  }
</script>

<section class="logo" aria-label={t("Startup logo")}>
  <div class="pick">
    <button type="button" disabled={logo.busy} onclick={() => void logo.choose()}>
      {t("Choose image…")}
    </button>
    <fieldset class="mode" disabled={logo.busy}>
      <legend>{t("Background")}</legend>
      <label>
        <input
          type="radio"
          name="logo-mode"
          checked={!logo.alpha}
          disabled={logo.opaqueDisabledReason !== null}
          onchange={() => void logo.setAlpha(false)}
        />
        {t("Opaque")}
      </label>
      <label>
        <input
          type="radio"
          name="logo-mode"
          checked={logo.alpha}
          onchange={() => void logo.setAlpha(true)}
        />
        {t("Transparent")}
      </label>
    </fieldset>
  </div>
  {#if logo.opaqueDisabledReason !== null}
    <p class="disabled-reason" data-testid="logo-mode-reason">{t(logo.opaqueDisabledReason)}</p>
  {/if}
  <p class="formats">{t("PNG, JPEG, BMP or a raw logo file (.bin).")}</p>
  <div class="builtins" role="group" aria-labelledby="logo-builtins-label">
    <span id="logo-builtins-label">{t("Or use the open-powerz logo:")}</span>
    {#each BUILTIN_LOGOS as b (b.name)}
      <button
        type="button"
        disabled={logo.busy}
        aria-pressed={logo.builtin === b.name}
        onclick={() => void logo.useBuiltin(b.name)}>{t(b.label)}</button
      >
    {/each}
  </div>

  <p class="duration">
    {t("Startup screen:")}
    <span data-testid="logo-duration">{t(logo.startupDuration ?? "not read yet")}</span>
  </p>
  {#if logo.durationOff}
    <div class="duration-hint" data-testid="logo-duration-hint">
      <p>{t("The startup screen is off. Upload turns it on at 3 s, or show it now for:")}</p>
      <div class="duration-choices">
        {#each [1, 3, 5] as const as s (s)}
          <button
            type="button"
            disabled={logo.busy || logo.durationWriting}
            onclick={() => void logo.setDuration(s)}>{s} s</button
          >
        {/each}
      </div>
      {#if logo.durationError}
        <p class="error">{translateMessage(logo.durationError.message)}</p>
      {/if}
    </div>
  {/if}

  {#if logo.error && !logo.preview}
    <p class="error" role="alert">{translateMessage(logo.error.message)}</p>
  {/if}

  {#if logo.preview}
    {@const p = logo.preview}
    <div class="preview">
      <canvas
        bind:this={canvas}
        data-testid="logo-preview"
        width={p.width}
        height={p.height}
        style:width="{p.width}px"
        style:height="{p.height}px"
        aria-label={t("Logo preview, {0} × {1} pixels", p.width, p.height)}
      ></canvas>
    </div>
    <dl class="numbers">
      <div>
        <dt>{tc("logo", "Size")}</dt>
        <dd data-testid="logo-size">{p.width} × {p.height}</dd>
      </div>
      <div>
        <dt>{t("Blob")}</dt>
        <dd data-testid="logo-blob-size">{bytes(p.blob_size)}</dd>
      </div>
      <div>
        <dt>{t("Chunks")}</dt>
        <dd data-testid="logo-chunks">{p.chunks}</dd>
      </div>
    </dl>
    {#if p.small_side_warning}
      <p class="warning" data-testid="logo-small-warning">
        {t("A side is below 48 pixels: the logo may be hard to see on the meter.")}
      </p>
    {/if}
  {/if}

  <div class="writes">
    <DesktopOnly available={features.logoUpload} label="Upload">
      <button
        type="button"
        disabled={logo.busy || logo.uploadDisabledReason !== null}
        title={logo.uploadDisabledReason ? t(logo.uploadDisabledReason) : undefined}
        onclick={() => logo.askUpload()}
      >
        {t("Upload")}
      </button>
    </DesktopOnly>
    <DesktopOnly available={features.logoUpload} label="Remove">
      <button
        type="button"
        disabled={logo.busy || logo.removeDisabledReason !== null}
        title={logo.removeDisabledReason ? t(logo.removeDisabledReason) : undefined}
        onclick={() => logo.askRemove()}
      >
        {t("Remove")}
      </button>
    </DesktopOnly>
    <button
      type="button"
      disabled={logo.busy || logo.reading || logo.readDisabledReason !== null}
      title={logo.readDisabledReason ? t(logo.readDisabledReason) : undefined}
      onclick={() => void logo.read()}>{t("Read")}</button
    >
  </div>
  {#if logo.reading && readProgressLabel !== null}
    <div class="progress" data-testid="logo-read-progress">
      <progress
        aria-label={readProgressLabel}
        max={logo.readProgress?.total ?? 1}
        value={logo.readProgress?.done ?? 0}
      ></progress>
      <p aria-live="polite">{readProgressLabel}</p>
    </div>
  {/if}
  {#if areaLabel !== null}
    {@const a = logo.area}
    <div class="area">
      <p data-testid="logo-area">{areaLabel}</p>
      {#if a?.status === "logo"}
        <button
          type="button"
          disabled={logo.busy || logo.reading || logo.readDisabledReason !== null}
          title={logo.readDisabledReason ? t(logo.readDisabledReason) : undefined}
          onclick={() => void logo.read(true)}>{t("Show stored logo")}</button
        >
      {/if}
      {#if a?.image && a.width !== null && a.height !== null}
        <div class="preview">
          <canvas
            bind:this={storedCanvas}
            data-testid="logo-stored"
            width={a.width}
            height={a.height}
            style:width="{a.width}px"
            style:height="{a.height}px"
            aria-label={t("Stored logo, {0} × {1} pixels", a.width, a.height)}
          ></canvas>
        </div>
      {/if}
    </div>
  {/if}
  {#if !logo.busy && (logo.uploadDisabledReason ?? logo.removeDisabledReason) !== null}
    <p class="disabled-reason" data-testid="logo-disabled-reason">
      {t(logo.uploadDisabledReason ?? logo.removeDisabledReason ?? "")}
    </p>
  {/if}

  {#if logo.phase === "writing"}
    <div class="progress">
      <progress
        aria-label={progressLabel}
        max={logo.progress?.total ?? 1}
        value={logo.progress?.done ?? 0}
      ></progress>
      <p aria-live="polite">
        {t("{0}. This cannot be stopped; keep the meter plugged in.", progressLabel)}
      </p>
    </div>
  {:else if logo.phase === "saving"}
    <div class="menu-save" data-testid="logo-menu-save" role="status" aria-live="polite">
      <p class="done">{writtenLabel}</p>
      <h3>{t("Save the settings on the meter")}</h3>
      <ol>
        <li>{t("On the meter, open Settings.")}</li>
        <li>{t("Choose the startup logo duration.")}</li>
        <li>{t("Pick a value and save it (Disable keeps the startup screen off).")}</li>
      </ol>
      <p class="unplug" data-testid="logo-menu-save-unplug">
        {t("Don't unplug the meter until the app says the settings are saved.")}
      </p>
      <p class="check" data-testid="logo-menu-save-status">
        {t("Checking the settings… not saved yet (check {0})", logo.saveCheck.checks)}{logo
          .saveCheck.error
          ? `: ${translateMessage(logo.saveCheck.error.message)}`
          : ""}
      </p>
    </div>
  {:else if logo.phase === "done"}
    <p class="done" role="status">{writtenLabel}</p>
    {#if logo.written?.settings === "needs_menu_save" && logo.written.startup_duration !== null}
      <p class="done" data-testid="logo-menu-save-done">
        {t("The meter saved its settings. Startup screen: {0}.", t(logo.written.startup_duration))}
      </p>
    {/if}
  {:else if logo.phase === "failed" && logo.failure}
    {@const f = logo.failure}
    <div class="error" role="alert">
      <p>
        {f.chunk !== null
          ? t(
              "{0} failed at chunk {1}: {2}",
              t(f.step),
              f.chunk,
              translateMessage(logo.error?.message ?? ""),
            )
          : t("{0} failed: {1}", t(f.step), translateMessage(logo.error?.message ?? ""))}
      </p>
      <p>{t(f.advice)}</p>
    </div>
  {/if}
</section>

{#if logo.confirming}
  <LogoConfirmDialog
    action={logo.confirming}
    {target}
    durationText={logo.confirming === "upload" ? logo.uploadConfirmText : logo.removeConfirmText}
    onCancel={() => logo.cancelConfirm()}
    onConfirm={(typed) => void logo.confirm(typed)}
  />
{/if}

<style>
  .logo {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    min-width: 0;
  }
  .pick {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem;
  }
  .mode {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    border: none;
    margin: 0;
    padding: 0;
  }
  .mode legend {
    float: left;
    margin-right: 0.5rem;
    color: var(--muted);
  }
  .writes {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
  }
  .area {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
  .area p {
    margin: 0;
  }
  .progress {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }
  .progress progress {
    width: 100%;
    max-width: 24rem;
  }
  .progress p,
  .done {
    margin: 0;
    font-variant-numeric: tabular-nums;
  }
  .duration {
    margin: 0;
  }
  .menu-save {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    padding: 0.5rem 0.75rem;
    border: 1px solid var(--border);
    border-radius: 6px;
  }
  .menu-save h3 {
    margin: 0;
    font-size: 1rem;
  }
  .menu-save ol {
    margin: 0;
    padding-left: 1.5rem;
  }
  .menu-save p {
    margin: 0;
  }
  .menu-save .unplug {
    font-weight: 600;
  }
  .menu-save .check {
    color: var(--muted, var(--text));
    font-variant-numeric: tabular-nums;
  }
  .duration-hint {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding: 0.5rem 0.75rem;
    border: 1px solid var(--border);
    border-radius: 6px;
  }
  .duration-hint p {
    margin: 0;
  }
  .duration-choices {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .builtins {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }
  .formats {
    margin: 0;
    font-size: 0.875rem;
    color: var(--muted);
  }
  .preview {
    max-width: 100%;
    overflow-x: auto;
    padding: 1px;
  }
  .preview canvas {
    display: block;
    flex: none;
    image-rendering: pixelated;
    /* An outline, not a border: the box stays the logo's exact size. */
    outline: 1px solid var(--border);
    /* A checkerboard shows through the transparent pixels. */
    background: repeating-conic-gradient(#ccc 0% 25%, #fff 0% 50%) 0 0 / 12px 12px;
  }
  .numbers {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1.5rem;
    margin: 0;
  }
  .numbers div {
    display: flex;
    gap: 0.4rem;
  }
  .numbers dt {
    color: var(--muted);
  }
  .numbers dd {
    margin: 0;
    font-variant-numeric: tabular-nums;
  }
  .warning {
    margin: 0;
    color: var(--warning, var(--text));
  }
  .error {
    margin: 0;
    color: var(--danger);
  }
  .disabled-reason {
    margin: 0;
    color: var(--muted, var(--text));
  }
</style>
