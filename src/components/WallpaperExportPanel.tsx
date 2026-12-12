import LightingControls from './LightingControls';
import { GifButton } from './CardGif';
import { useLocale } from '../i18n';
import { useEffect, useRef, useState } from 'react';
import { PRESET_ORDER, PRESETS, type PresetId } from '../data/cardPresets';
import { Slider, type IntensitySettings } from './ControlsPanel';

type WallpaperExportPanelProps = {
  toolsRef: React.Ref<HTMLDivElement>;
  cardScale: number;
  onScaleChange: (scale: number) => void;
  cornerRadius: number;
  onCornerRadiusChange: (radius: number) => void;
  presetId: PresetId;
  onPresetChange: (preset: PresetId) => void;
  intensity: IntensitySettings;
  onIntensityChange: (intensity: IntensitySettings) => void;
  idleMotion: boolean;
  onIdleMotionChange: (enabled: boolean) => void;
  flipped: boolean;
  onFlip: () => void;
  onBack: () => void;
  onExport: () => void;
  exporting: boolean;
  aspectWarning: string;
  status: string;
};

export default function WallpaperExportPanel(props: WallpaperExportPanelProps) {
  const { t } = useLocale();
  const [presetMenuOpen, setPresetMenuOpen] = useState(false);
  const [activePresetIndex, setActivePresetIndex] = useState(PRESET_ORDER.indexOf(props.presetId));
  const presetMenuRef = useRef<HTMLDivElement>(null);
  const selectedPresetIndex = PRESET_ORDER.indexOf(props.presetId);

  useEffect(() => {
    if (!presetMenuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!presetMenuRef.current?.contains(event.target as Node)) setPresetMenuOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPresetMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [presetMenuOpen]);

  function handlePresetKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      const next = (activePresetIndex + direction + PRESET_ORDER.length) % PRESET_ORDER.length;
      setActivePresetIndex(next);
      setPresetMenuOpen(true);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!presetMenuOpen) setPresetMenuOpen(true);
      else {
        props.onPresetChange(PRESET_ORDER[activePresetIndex]);
        setPresetMenuOpen(false);
      }
    }
  }

  return (
    <aside className="wallpaper-export studio-panel" aria-labelledby="wallpaper-export-title">
      <button type="button" className="controls__btn controls__btn--ghost" onClick={props.onBack}>
        {t('← 返回编辑')}
      </button>
      <h1 id="wallpaper-export-title">{t('导出 Windows 壁纸')}</h1>
      <div className="stage-controls" ref={props.toolsRef} />
      <Slider
        label={t('卡片大小')}
        min={0.4}
        max={1.2}
        step={0.05}
        value={props.cardScale}
        displayValue={Math.round(props.cardScale * 100) + '%'}
        onChange={props.onScaleChange}
      />
      <Slider label={t('圆角')} min={0} max={0.2} step={0.01}
        value={props.cornerRadius} displayValue={Math.round(props.cornerRadius * 100) + '%'}
        onChange={props.onCornerRadiusChange} />
      <div className="wallpaper-export__field wallpaper-export__select-field" ref={presetMenuRef}>
        {t('卡面效果')}
        <button type="button" className="wallpaper-export__select-trigger" aria-haspopup="listbox"
          aria-expanded={presetMenuOpen} onClick={() => {
            setActivePresetIndex(selectedPresetIndex);
            setPresetMenuOpen((open) => !open);
          }} onKeyDown={handlePresetKeyDown}>
          <span>{t(PRESETS[props.presetId].label)}</span><span className="wallpaper-export__select-chevron" aria-hidden="true" />
        </button>
        {presetMenuOpen && <div className="wallpaper-export__options" role="listbox" aria-label={t('卡面效果')}>
          {PRESET_ORDER.map((id, index) => <button type="button" role="option" aria-selected={id === props.presetId}
            className={'wallpaper-export__option' + (index === activePresetIndex ? ' is-active' : '')}
            key={id} onMouseEnter={() => setActivePresetIndex(index)} onClick={() => {
              props.onPresetChange(id);
              setActivePresetIndex(index);
              setPresetMenuOpen(false);
            }}>{t(PRESETS[id].label)}</button>)}
        </div>}
      </div>
      <LightingControls value={props.intensity} onChange={patch => props.onIntensityChange({ ...props.intensity, ...patch })} />
      {props.presetId !== 'normal' && (
        <>
          <Slider label={t('镭射强度')} min={0} max={2} step={0.05} value={props.intensity.foilScale}
            onChange={(foilScale) => props.onIntensityChange({ ...props.intensity, foilScale })} />
          <Slider label={t('流光速度')} min={0} max={2} step={0.05} value={props.intensity.speedScale}
            onChange={(speedScale) => props.onIntensityChange({ ...props.intensity, speedScale })} />
        </>
      )}
      <label className="wallpaper-export__field">
        {t('初始卡面')}
        <select value={props.flipped ? 'back' : 'front'} onChange={props.onFlip}>
          <option value="front">{t('正面')}</option>
          <option value="back">{t('背面')}</option>
        </select>
      </label>
      <label className="wallpaper-export__check">
        <input type="checkbox" checked={props.idleMotion}
          onChange={(event) => props.onIdleMotionChange(event.currentTarget.checked)} />
        {t('待机漂浮和摇晃')}
      </label>
      {props.aspectWarning && <p className="controls__hint controls__hint--warning">{props.aspectWarning}</p>}
      <button type="button" className="controls__btn controls__btn--primary" onClick={props.onExport} disabled={props.exporting}>
        {props.exporting ? t('正在打包…') : t('下载壁纸 ZIP')}
      </button>
      <GifButton />
      <p className="controls__hint" role="status">{t(props.status) || t('解压后，将 index.html 导入壁纸软件。')}</p>
    </aside>
  );
}
