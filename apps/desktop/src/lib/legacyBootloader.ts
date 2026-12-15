/** What a meter on the old (2.1) bootloader means for the user, with the how-to link:
 * the same text as the engine's `LEGACY_BOOTLOADER_HELP` (FR BKSE70, AC .5). */
export const LEGACY_BOOTLOADER_HELP =
  "This meter's bootloader is an old generation (2.1-style), supported only experimentally, from the CLI; nothing was sent to it. Unplug the meter and plug it back in (no buttons) to return to the application firmware. An experimental path, tested on one real meter with bootloader 2.1 (a retry after a failed run and a start from the application are not yet verified), is opt-in with `powerz firmware flash FILE --i-understand --experimental-old-bootloader`. See https://github.com/nesquikm/open-powerz/blob/main/docs/how-to/update-firmware.md#old-bootloader";
