import { playSfx } from '../audio/sfx';

export type AppMode = 'card' | 'pack';

type ModeOption = { id: AppMode; label: string };

const MODES: ModeOption[] = [
  { id: 'card', label: 'Card Render Preview' },
  { id: 'pack', label: 'Pack Opening' },
];

type ModeSwitcherProps = {
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
};

/**
 * Top-of-screen pill toggle that swaps the whole app between the existing card
 * renderer and the new pack-opening experience. Kept intentionally minimal so
 * the active mode stays the hero.
 */
export default function ModeSwitcher({ mode, onModeChange }: ModeSwitcherProps) {
  return (
    <div className="mode-switcher" role="tablist" aria-label="App mode">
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
