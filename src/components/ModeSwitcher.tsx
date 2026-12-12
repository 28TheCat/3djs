import { playSfx } from '../audio/sfx';

export type AppMode = 'card' | 'pack' | 'ticket' | 'shikishi' | 'spire' | 'badge';

type ModeOption = { id: AppMode; label: string };

const MODES: ModeOption[] = [
  { id: 'card', label: '卡牌展示' },
  { id: 'badge', label: '吧唧工坊' },
  { id: 'pack', label: '开启卡包' },
  { id: 'ticket', label: '光栅票根' },
  { id: 'shikishi', label: '赛博色纸' },
  { id: 'spire', label: '杀戮尖塔' },
];

type ModeSwitcherProps = {
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
};

/**
 * Top-of-screen mode switcher for the collectible previews.
 */
export default function ModeSwitcher({ mode, onModeChange }: ModeSwitcherProps) {
  return (
    <div className="mode-switcher" role="tablist" aria-label="展示模式">
      {MODES.map((option) => {
        const active = option.id === mode;
        return (
          <button
            key={option.id}
            type="button"
            role="tab"
            aria-selected={active}
            className={`mode-switcher__btn${
              active ? ' mode-switcher__btn--active' : ''
            }`}
            onClick={() => {
              if (active) return;
              playSfx('mode_switch');
              onModeChange(option.id);
            }}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
