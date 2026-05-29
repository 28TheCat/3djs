/**
 * Placeholder sound-effect layer.
 *
 * Real audio is out of scope for this prototype, but every place that *should*
 * play a sound calls `playSfx(name)` so wiring up an <Audio> pool / Howler /
 * Web Audio later is a one-file change. For now it is a no-op (with an opt-in
 * dev log) so the call sites are documented and discoverable.
 */
export type SfxName =
  | 'ui_click'
  | 'mode_switch'
  | 'pack_rip_start'
  | 'pack_rip_progress'
  | 'pack_rip_complete'
  | 'pack_open'
  | 'card_reveal_common'
  | 'card_reveal_rare'
  | 'card_reveal_epic'
  | 'card_reveal_legendary'
  | 'card_reveal_ultimate';

let enabled = true;

/** Toggle all sfx on/off (handy for a future settings menu). */
export function setSfxEnabled(value: boolean): void {
  enabled = value;
}

/**
 * Plays a named sound effect. No-op placeholder for now -- swap the body for a
 * real audio implementation later without touching any call sites.
 */
export function playSfx(name: SfxName): void {
  if (!enabled) return;
  if (import.meta.env.DEV) {
    // eslint-disable-next-line no-console
    console.debug(`[sfx] ${name}`);
  }
}
