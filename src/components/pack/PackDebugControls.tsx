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
    <div className="controls pack-controls studio-panel">
      <p className="controls__hint">
        {labelForState(pack.state, pack.revealedCount, pack.totalCards)}
      </p>
      <div className="controls__row">
        <button
          type="button"
          className="controls__btn controls__btn--ghost"
          onClick={pack.reset}
        >
          重置卡包
        </button>
        <button
          type="button"
          className="controls__btn controls__btn--ghost"
          onClick={pack.autoOpen}
          disabled={pack.state !== 'idle'}
        >
          自动开启
        </button>
        <button
          type="button"
          className="controls__btn controls__btn--primary"
          onClick={pack.revealNext}
          disabled={!canReveal}
        >
          翻开下一张
        </button>
      </div>
      <div className="controls__row">
        <button
          type="button"
          className="controls__btn controls__btn--ghost"
          onClick={pack.skipToRare}
        >
          展示稀有卡
        </button>
        <button
          type="button"
          className="controls__btn controls__btn--ghost"
          onClick={onToggleEffects}
          aria-pressed={effectsHigh}
        >
          特效：{effectsHigh ? '强' : '柔和'}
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
      return '沿卡包顶部横向滑动，撕开包装。';
    case 'draggingRip':
      return '继续滑动…';
    case 'ripped':
      return '包装已撕开！';
    case 'opening':
      return '正在开启…';
    case 'revealingCards':
      return `点击翻牌（${revealed}/${total}）`;
    case 'complete':
      return '卡牌已全部翻开！重置卡包即可再开一包。';
    default:
      return '';
  }
}
