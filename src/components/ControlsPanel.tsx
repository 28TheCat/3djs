import { useState } from 'react';
import { type PresetId } from '../data/cardPresets';
import CardTemplateControls from './CardTemplateControls';
import SurfaceFinishControls from './SurfaceFinishControls';
import type { TemplateSettings } from '../data/cardTemplate';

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
  cardChoice: string;
  onCardChoiceChange: (choice: string) => void;
  hasCustomCard: boolean;
  onCustomCard: (file: File) => void;
  onCustomBack: (file: File) => void;
  frontSource?: string;
  backSource?: string;
  onOpenCrop: (side: 'front' | 'back') => void;
  hasCustomBack: boolean;
  aspectWarning: string;
  onResetBack: () => void;
  onOpenExport: () => void;
  onBack: () => void;
  status: string;
  cardScale: number;
  onCardScaleChange: (scale: number) => void;
  cornerRadius: number;
  onCornerRadiusChange: (radius: number) => void;
  templateApplied: boolean;
  templateSettings: TemplateSettings;
  onTemplateChange: (settings: TemplateSettings) => void;
  onApplyTemplate: (settings: TemplateSettings) => Promise<void>;
  onResetTemplate: () => void;
};

export default function ControlsPanel({
  flipped,
  onFlip,
  presetId,
  onPresetChange,
  intensity,
  onIntensityChange,
  cardChoice,
  onCardChoiceChange,
  hasCustomCard,
  onCustomCard,
  onCustomBack,
  frontSource,
  backSource,
  onOpenCrop,
  hasCustomBack,
  aspectWarning,
  onResetBack,
  onOpenExport,
  onBack,
  status,
  cardScale,
  onCardScaleChange,
  cornerRadius,
  onCornerRadiusChange,
  templateApplied,
  templateSettings,
  onTemplateChange,
  onApplyTemplate,
  onResetTemplate,
}: ControlsPanelProps) {
  const [open, setOpen] = useState(false);
  const [templateOpen, setTemplateOpen] = useState(true);

  return (
    <div className="controls card-controls studio-panel">
      <div className="card-edit-heading">
        <button type="button" className="controls__btn controls__btn--ghost" onClick={onBack}>
          ← 返回展示
        </button>
        <h1>卡片编辑</h1>
      </div>
      <div className="card-controls__toolbar">
        <SurfaceFinishControls kind="card" presetId={presetId} onPresetChange={onPresetChange} intensity={intensity} onIntensityChange={onIntensityChange} />

        <div className="controls__row">
          <label className="controls__btn controls__btn--ghost card-controls__select">
            <select
              value={cardChoice}
              onChange={(event) => onCardChoiceChange(event.target.value)}
              aria-label="选择卡片"
            >
              <option value="ember">余烬回响</option>
              <option value="isaac">以撒卡牌（隐者）</option>
              <option value="common">普通卡</option>
              <option value="rare">稀有卡</option>
              {hasCustomCard && <option value="custom">自定义卡面</option>}
            </select>
          </label>
          <label className="controls__btn controls__btn--ghost card-controls__upload">
            上传正面
            <input
              type="file"
              accept="image/*"
              aria-label="上传自定义卡面"
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                if (file) onCustomCard(file);
                event.currentTarget.value = '';
              }}
            />
          </label>
          {frontSource && (
            <button type="button" className="controls__btn controls__btn--ghost"
              onClick={() => onOpenCrop('front')}>裁剪正面</button>
          )}
          <label className="controls__btn controls__btn--ghost card-controls__upload">
            上传背面
            <input
              type="file"
              accept="image/*"
              aria-label="上传自定义背面"
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                if (file) onCustomBack(file);
                event.currentTarget.value = '';
              }}
            />
          </label>
          {backSource && (
            <button type="button" className="controls__btn controls__btn--ghost"
              onClick={() => onOpenCrop('back')}>裁剪背面</button>
          )}
          {hasCustomBack && (
            <button type="button" className="controls__btn controls__btn--ghost" onClick={onResetBack}>
              恢复默认背面
            </button>
          )}
          <button type="button" className="controls__btn controls__btn--ghost"
            aria-expanded={templateOpen} aria-controls="card-template-settings"
            onClick={() => setTemplateOpen((value) => !value)}>
            卡片模板
          </button>
        </div>
        <div className="card-controls__size">
          <Slider
            label="卡片大小"
            min={0.4}
            max={1.2}
            step={0.05}
            value={cardScale}
            displayValue={Math.round(cardScale * 100) + '%'}
            onChange={onCardScaleChange}
          />
          <Slider
            label="圆角"
            min={0}
            max={0.2}
            step={0.01}
            value={cornerRadius}
            displayValue={Math.round(cornerRadius * 100) + '%'}
            onChange={onCornerRadiusChange}
          />
        </div>
        <div className="controls__row">
          <button
            type="button"
            className="controls__btn controls__btn--ghost"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="card-effect-sliders"
          >
            {open ? '收起效果设置' : '调整效果'}
          </button>
          <button
            type="button"
            className="controls__btn controls__btn--primary"
            onClick={onFlip}
            aria-label={flipped ? '显示正面' : '翻转卡片'}
          >
            <span className="controls__btn-icon" aria-hidden>
              {flipped ? '\u21BB' : '\u21BA'}
            </span>
            <span>{flipped ? '显示正面' : '翻转卡片'}</span>
          </button>
        </div>
        <div className="controls__row">
          <button
            type="button"
            className="controls__btn controls__btn--ghost"
            onClick={onOpenExport}
          >
            导出壁纸 →
          </button>
        </div>
      </div>
      <div id="card-template-settings" hidden={!templateOpen}>
        <CardTemplateControls applied={templateApplied} settings={templateSettings}
          onChange={onTemplateChange} onApply={onApplyTemplate} onReset={onResetTemplate} />
      </div>

      {aspectWarning && (
        <p key={aspectWarning} className="controls__hint controls__hint--warning" role="status">
          {aspectWarning}
        </p>
      )}
      {status && <p className="controls__hint" role="status">{status}</p>}
    </div>
  );
}

type SliderProps = {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  displayValue?: string;
  disabled?: boolean;
  onChange: (v: number) => void;
};

export function Slider({
  label,
  min,
  max,
  step,
  value,
  displayValue,
  disabled,
  onChange,
}: SliderProps) {
  const pct = Math.round(((value - min) / (max - min)) * 100);
  return (
    <label className={`slider${disabled ? ' slider--disabled' : ''}`}>
      <span className="slider__label">
        <span>{label}</span>
        <span className="slider__value">{displayValue ?? value.toFixed(2)}</span>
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


