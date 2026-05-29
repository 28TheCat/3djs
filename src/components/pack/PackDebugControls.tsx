import type { PackOpeningController } from '../../hooks/usePackOpeningState';

type PackDebugControlsProps = {
  pack: PackOpeningController;
  effectsHigh: boolean;
  onToggleEffects: () => void;
};

/**
 * Secondary debug controls for the pack flow. Kept visually quiet (ghost
 * buttons) so the pack stays the hero.
 */
export default function PackDebugControls({
  pack,
  effectsHigh,
  onToggleEffects,
}: PackDebugControlsProps) {
  const canReveal =
    pack.state === 'revealingCards' && pack.revealedCount < pack.totalCards;

  return (
    <div className="controls pack-controls">
      <p className="controls__hint">
        {labelForState(pack.state, pack.revealedCount, pack.totalCards)}
      </p>
      <div className="controls__row">
        <button
          type="button"
          className="controls__btn controls__btn--ghost"
          onClick={pack.reset}
        >
          Reset Pack
        </button>
        <button
          type="button"
          className="controls__btn controls__btn--ghost"
          onClick={pack.autoOpen}
          disabled={pack.state !== 'idle'}
        >
          Auto Open
        </button>
        <button
          type="button"
          className="controls__btn controls__btn--primary"
          onClick={pack.revealNext}
          disabled={!canReveal}
        >
          Reveal Next Card
        </button>
      </div>
      <div className="controls__row">
        <button
          type="button"
          className="controls__btn controls__btn--ghost"
          onClick={pack.skipToRare}
        >
          Force Rare Reveal
        </button>
        <button
          type="button"
          className="controls__btn controls__btn--ghost"
          onClick={onToggleEffects}
          aria-pressed={effectsHigh}
        >
          Effects: {effectsHigh ? 'High' : 'Soft'}
        </button>
      </div>
    </div>
  );
}

function labelForState(
  state: PackOpeningController['state'],
  revealed: number,
  total: number,
): string {
  switch (state) {
    case 'idle':
      return 'Swipe across the top crimp to rip the pack open.';
    case 'draggingRip':
      return 'Keep going...';
    case 'ripped':
      return 'Ripped!';
    case 'opening':
      return 'Opening...';
    case 'revealingCards':
      return `Tap to reveal (${revealed}/${total})`;
    case 'complete':
      return 'All cards revealed! Reset to open another.';
    default:
      return '';
  }
}
