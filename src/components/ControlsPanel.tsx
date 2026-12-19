import EditorAction from './EditorAction';
import { Slider } from './StudioSlider';
import StudioSection from './StudioSection';
import MediaUpload from './MediaUpload';
import StudioSidebar, { StageControls } from '@/components/StudioSidebar';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

import { Select, SelectItem } from '@/components/ui/select';


import type { Lighting } from '../data/lighting';
import LightingControls from './LightingControls';
import { GifButton } from './CardGif';
import { useLocale } from '../i18n';

import { type PresetId } from '../data/cardPresets';
import CardTemplateControls from './CardTemplateControls';
import SurfaceFinishControls from './SurfaceFinishControls';
import type { TemplateSettings } from '../data/cardTemplate';

export type IntensitySettings = Lighting & {
  foilScale: number;
  speedScale: number;
};

type ControlsPanelProps = {
  toolsRef: React.Ref<HTMLDivElement>;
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
  onOpenLayers: () => void;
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
  toolsRef,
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
  onOpenLayers,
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
  const { t } = useLocale();



  return (
    <StudioSidebar title={t('卡片编辑')} className="controls card-controls">
      <div className="card-edit-heading">
        <EditorAction action="back" onClick={onBack}>
          {t('← 返回展示')}
        </EditorAction>
        <h1>{t('卡片编辑')}</h1>
      </div>
      <StageControls toolsRef={toolsRef} />
      <Button variant="default" type="button" className="controls__btn" onClick={onOpenLayers}>
        {t('多图层制卡')}
      </Button>
      <div className="card-controls__toolbar">
        <LightingControls value={intensity} onChange={patch => onIntensityChange({ ...intensity, ...patch })} />
        <StudioSection defaultOpen heading={t('材质')}><SurfaceFinishControls kind="card"  presetId={presetId} onPresetChange={onPresetChange} intensity={intensity} onIntensityChange={onIntensityChange} /></StudioSection>

        <div className="controls__row">
          <Label className="controls__btn controls__btn--ghost card-controls__select">
            <Select
              value={cardChoice}
              onValueChange={next => onCardChoiceChange(next)}
              aria-label={t('选择卡片')}
            >
              <SelectItem value="ember">{t('余烬回响')}</SelectItem>
              <SelectItem value="isaac">{t('以撒卡牌（隐者）')}</SelectItem>
              <SelectItem value="common">{t('普通卡')}</SelectItem>
              <SelectItem value="rare">{t('稀有卡')}</SelectItem>
              {hasCustomCard && <SelectItem value="custom">{t('自定义卡面')}</SelectItem>}
            </Select>
          </Label>
          <MediaUpload className="controls__btn controls__btn--ghost card-controls__upload" onFiles={files => onCustomCard(files[0])}>
            {t('上传正面')}
          </MediaUpload>
          {frontSource && (
            <Button variant="ghost" type="button" className="controls__btn"
              onClick={() => onOpenCrop('front')}>{t('裁剪正面')}</Button>
          )}
          <MediaUpload className="controls__btn controls__btn--ghost card-controls__upload" onFiles={files => onCustomBack(files[0])}>
            {t('上传背面')}
          </MediaUpload>
          {backSource && (
            <Button variant="ghost" type="button" className="controls__btn"
              onClick={() => onOpenCrop('back')}>{t('裁剪背面')}</Button>
          )}
          {hasCustomBack && (
            <Button variant="ghost" type="button" className="controls__btn" onClick={onResetBack}>
              {t('恢复默认背面')}
            </Button>
          )}
        </div>
        <div className="card-controls__size">
          <Slider
            label={t('卡片大小')}
            min={0.4}
            max={1.2}
            step={0.05}
            value={cardScale}
            displayValue={Math.round(cardScale * 100) + '%'}
            onChange={onCardScaleChange}
          />
          <Slider
            label={t('圆角')}
            min={0}
            max={0.2}
            step={0.01}
            value={cornerRadius}
            displayValue={Math.round(cornerRadius * 100) + '%'}
            onChange={onCornerRadiusChange}
          />
        </div>
        <div className="controls__row">
          <Button variant="ghost"
            type="button"
            className="controls__btn"
            onClick={onOpenExport}
          >
            {t('导出壁纸 →')}
          </Button>
        </div>
        <div className="controls__row">
          <GifButton />
        </div>
      </div>
      <StudioSection heading={t('快速套框')}>
        <CardTemplateControls applied={templateApplied} settings={templateSettings}
          onChange={onTemplateChange} onApply={onApplyTemplate} onReset={onResetTemplate} />
        </StudioSection>

      {aspectWarning && (
        <p key={aspectWarning} className="controls__hint controls__hint--warning" role="status">
          {aspectWarning}
        </p>
      )}
      {status && <p className="controls__hint" role="status">{t(status)}</p>}
    </StudioSidebar>
  );
}

export { Slider } from './StudioSlider';
