import { useState } from 'react';
import { PRESETS, PRESET_ORDER, type PresetId } from '../data/cardPresets';

export type IntensitySettings = {
  foilScale: number;
  speedScale: number;
};

type ControlsPanelProps = {
  flipped: boolean;
  onFlip: () => void;
  presetId: PresetId;
  onPresetChange: (id: PresetId) => void;
  intensity: IntensitySettings;
  onIntensityChange: (next: IntensitySettings) => void;
};

export default function ControlsPanel({
  flipped,
  onFlip,
  presetId,
  onPresetChange,
  intensity,
  onIntensityChange,
}: ControlsPanelProps) {
  const [open, setOpen] = useState(false);
  const activePreset = PRESETS[presetId];
  const slidersDisabled = presetId === 'normal';

  return (
    <div className={`controls${open ? ' controls--expanded' : ''}`}>
      <div className="controls__row" role="tablist" aria-label="Visual presets">
        {PRESET_ORDER.map((id) => {
          const p = PRESETS[id];
          const active = id === presetId;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`controls__btn${active ? ' controls__btn--active' : ''}`}
              onClick={() => onPresetChange(id)}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      <p className="controls__hint">{activePreset.short}</p>

      {open && (
        <div className="controls__sliders">
          <Slider
            label="Foil intensity"
            min={0}
            max={2}
            step={0.05}
            value={intensity.foilScale}
            disabled={slidersDisabled}
            onChange={(v) =>
              onIntensityChange({ ...intensity, foilScale: v })
            }
          />
          <Slider
            label="Shimmer speed"
            min={0}
            max={2}
            step={0.05}
            value={intensity.speedScale}
            disabled={slidersDisabled}
            onChange={(v) =>
              onIntensityChange({ ...intensity, speedScale: v })
            }
          />
        </div>
      )}

      <div className="controls__row">
        <button
          type="button"
          className="controls__btn controls__btn--ghost"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="card-effect-sliders"
        >
          {open ? 'Hide effects' : 'Adjust effects'}
        </button>
        <button
          type="button"
          className="controls__btn controls__btn--primary"
          onClick={onFlip}
          aria-label="Flip card"
        >
          <span className="controls__btn-icon" aria-hidden>
            {flipped ? '\u21BB' : '\u21BA'}
          </span>
          <span>{flipped ? 'Show front' : 'Flip card'}</span>
        </button>
      </div>
    </div>
  );
}

type SliderProps = {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  disabled?: boolean;
  onChange: (v: number) => void;
};

function Slider({
  label,
  min,
  max,
  step,
  value,
  disabled,
  onChange,
}: SliderProps) {
  const pct = Math.round(((value - min) / (max - min)) * 100);
  return (
    <label className={`slider${disabled ? ' slider--disabled' : ''}`}>
      <span className="slider__label">
        <span>{label}</span>
        <span className="slider__value">{value.toFixed(2)}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ ['--slider-pct' as string]: `${pct}%` }}
      />
    </label>
  );
}
