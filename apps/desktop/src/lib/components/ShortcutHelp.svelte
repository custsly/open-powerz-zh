<script lang="ts">
  import { t } from "../i18n/index.svelte";
  import { SHORTCUTS } from "../shortcuts";
  import Panel from "./Panel.svelte";
  import Term from "./Term.svelte";

  let { onClose }: { onClose: () => void } = $props();
</script>

<Panel
  id="shortcut-help"
  title={t("Keyboard shortcuts")}
  closeLabel={t("Close shortcut list")}
  placement="bottom"
  {onClose}
>
  <dl>
    {#each SHORTCUTS as s (s.keys)}
      <dt><kbd>{t(s.keys)}</kbd></dt>
      <dd>
        {#if t(s.description).endsWith(" SPS")}{t(s.description).slice(0, -"SPS".length)}<Term
            key="term.sps">SPS</Term
          >{:else}{t(s.description)}{/if}
      </dd>
    {/each}
  </dl>
</Panel>

<style>
  /* The shared panel caps at 24rem; this list needs room for one-line rows. */
  :global(#shortcut-help) {
    max-width: calc(100vw - 2rem);
  }
  dl {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 0.25rem 0.75rem;
    margin: 0.75rem 0 0;
  }
  dt,
  dd {
    margin: 0;
    white-space: nowrap;
  }
  /* Below the app's minimum width (a narrow browser view), wrap rather than spill. */
  @media (max-width: 600px) {
    dd {
      white-space: normal;
    }
  }
  kbd {
    font-family: inherit;
    font-weight: 600;
  }
</style>
