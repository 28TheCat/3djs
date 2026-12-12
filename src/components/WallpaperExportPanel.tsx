import { PRESET_ORDER, PRESETS, type PresetId } from '../data/cardPresets';
import { Slider, type IntensitySettings } from './ControlsPanel';

type WallpaperExportPanelProps = {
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
  return (
    <aside className="wallpaper-export studio-panel" aria-labelledby="wallpaper-export-title">
      <button type="button" className="controls__btn controls__btn--ghost" onClick={props.onBack}>
        ← 返回编辑
      </button>
      <h1 id="wallpaper-export-title">导出 Windows 壁纸</h1>
      <Slider
        label="卡片大小"
        min={0.4}
        max={1.2}
        step={0.05}
        value={props.cardScale}
        displayValue={Math.round(props.cardScale * 100) + '%'}
        onChange={props.onScaleChange}
      />
      <Slider label="圆角" min={0} max={0.2} step={0.01}
        value={props.cornerRadius} displayValue={Math.round(props.cornerRadius * 100) + '%'}
        onChange={props.onCornerRadiusChange} />
      <label className="wallpaper-export__field">
        卡面效果
        <select value={props.presetId} onChange={(event) => props.onPresetChange(event.target.value as PresetId)}>
          {PRESET_ORDER.map((id) => <option key={id} value={id}>{PRESETS[id].label}</option>)}
        </select>
      </label>
      {props.presetId !== 'normal' && (
        <>
          <Slider label="镭射强度" min={0} max={2} step={0.05} value={props.intensity.foilScale}
            onChange={(foilScale) => props.onIntensityChange({ ...props.intensity, foilScale })} />
          <Slider label="流光速度" min={0} max={2} step={0.05} value={props.intensity.speedScale}
            onChange={(speedScale) => props.onIntensityChange({ ...props.intensity, speedScale })} />
        </>
      )}
      <label className="wallpaper-export__field">
        初始卡面
        <select value={props.flipped ? 'back' : 'front'} onChange={props.onFlip}>
          <option value="front">正面</option>
          <option value="back">背面</option>
        </select>
      </label>
      <label className="wallpaper-export__check">
        <input type="checkbox" checked={props.idleMotion}
          onChange={(event) => props.onIdleMotionChange(event.currentTarget.checked)} />
        待机漂浮和摇晃
      </label>
      {props.aspectWarning && <p className="controls__hint controls__hint--warning">{props.aspectWarning}</p>}
      <button type="button" className="controls__btn controls__btn--primary" onClick={props.onExport} disabled={props.exporting}>
        {props.exporting ? '正在打包…' : '下载壁纸 ZIP'}
      </button>
      <p className="controls__hint" role="status">{props.status || '解压后，将 index.html 导入壁纸软件。'}</p>
    </aside>
  );
}
