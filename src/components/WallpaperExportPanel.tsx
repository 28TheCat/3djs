import MobilePanelHeading from '@/components/MobilePanelHeading';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectItem } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import LightingControls from './LightingControls';
import { GifButton } from './CardGif';
import { useLocale } from '../i18n';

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
  return (
    <aside className="wallpaper-export studio-panel" aria-labelledby="wallpaper-export-title">
      <MobilePanelHeading title={t('导出 Windows 壁纸')} />
      <Button variant="ghost" type="button" className="controls__btn" onClick={props.onBack}>
        {t('← 返回编辑')}
      </Button>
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
      <Label className="wallpaper-export__field">
        {t('材质')}
        <Select value={props.presetId} onValueChange={id => props.onPresetChange(id as PresetId)}>
          {PRESET_ORDER.map(id => <SelectItem key={id} value={id}>{t(PRESETS[id].label)}</SelectItem>)}
        </Select>
      </Label>
      <LightingControls value={props.intensity} onChange={patch => props.onIntensityChange({ ...props.intensity, ...patch })} />
      {props.presetId !== 'normal' && (
        <>
          <Slider label={t('镭射强度')} min={0} max={2} step={0.05} value={props.intensity.foilScale}
            onChange={(foilScale) => props.onIntensityChange({ ...props.intensity, foilScale })} />
          <Slider label={t('流光速度')} min={0} max={2} step={0.05} value={props.intensity.speedScale}
            onChange={(speedScale) => props.onIntensityChange({ ...props.intensity, speedScale })} />
        </>
      )}
      <Label className="wallpaper-export__field">
        {t('初始卡面')}
        <Select value={props.flipped ? 'back' : 'front'} onValueChange={props.onFlip}>
          <SelectItem value="front">{t('正面')}</SelectItem>
          <SelectItem value="back">{t('背面')}</SelectItem>
        </Select>
      </Label>
      <Label className="wallpaper-export__check">
        <Switch checked={props.idleMotion}
          onCheckedChange={props.onIdleMotionChange} />
        {t('待机漂浮和摇晃')}
      </Label>
      {props.aspectWarning && <p className="controls__hint controls__hint--warning">{props.aspectWarning}</p>}
      <Button variant="default" type="button" className="controls__btn" onClick={props.onExport} disabled={props.exporting}>
        {props.exporting ? t('正在打包…') : t('下载壁纸 ZIP')}
      </Button>
      <GifButton />
      <p className="controls__hint" role="status">{t(props.status) || t('解压后，将 index.html 导入壁纸软件。')}</p>
    </aside>
  );
}
