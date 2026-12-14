import MobilePanelHeading from '@/components/MobilePanelHeading';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ChevronDown } from 'lucide-react';
import { Select, SelectItem } from '@/components/ui/select';
import { Slider as RangeSlider } from '@/components/ui/slider';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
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
    <div className="controls card-controls studio-panel">
      <MobilePanelHeading title={t('卡片编辑')} />
      <div className="card-edit-heading">
        <Button variant="ghost" type="button" className="controls__btn" onClick={onBack}>
          {t('← 返回展示')}
        </Button>
        <h1>{t('卡片编辑')}</h1>
      </div>
      <div className="stage-controls" ref={toolsRef} />
      <Button variant="default" type="button" className="controls__btn" onClick={onOpenLayers}>
        {t('多图层制卡')}
      </Button>
      <div className="card-controls__toolbar">
        <LightingControls value={intensity} onChange={patch => onIntensityChange({ ...intensity, ...patch })} />
        <Collapsible defaultOpen>
          <CollapsibleTrigger className="controls__btn group w-full">
            {t('材质')}
            <ChevronDown aria-hidden size={16} className="group-data-[state=open]:rotate-180" />
          </CollapsibleTrigger>
          <CollapsibleContent className="pt-2"><SurfaceFinishControls kind="card"  presetId={presetId} onPresetChange={onPresetChange} intensity={intensity} onIntensityChange={onIntensityChange} /></CollapsibleContent>
        </Collapsible>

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
          <Label className="controls__btn controls__btn--ghost card-controls__upload">
            {t('上传正面')}
            <Input
              type="file"
              accept="image/*"
              aria-label={t('上传自定义卡面')}
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                if (file) onCustomCard(file);
                event.currentTarget.value = '';
              }}
            />
          </Label>
          {frontSource && (
            <Button variant="ghost" type="button" className="controls__btn"
              onClick={() => onOpenCrop('front')}>{t('裁剪正面')}</Button>
          )}
          <Label className="controls__btn controls__btn--ghost card-controls__upload">
            {t('上传背面')}
            <Input
              type="file"
              accept="image/*"
              aria-label={t('上传自定义背面')}
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                if (file) onCustomBack(file);
                event.currentTarget.value = '';
              }}
            />
          </Label>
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
      <Collapsible>
        <CollapsibleTrigger className="controls__btn w-full">{t('快速套框')}</CollapsibleTrigger>
        <CollapsibleContent className="pt-2">
        <CardTemplateControls applied={templateApplied} settings={templateSettings}
          onChange={onTemplateChange} onApply={onApplyTemplate} onReset={onResetTemplate} />
        </CollapsibleContent>
      </Collapsible>

      {aspectWarning && (
        <p key={aspectWarning} className="controls__hint controls__hint--warning" role="status">
          {aspectWarning}
        </p>
      )}
      {status && <p className="controls__hint" role="status">{t(status)}</p>}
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
  return (
    <Label className={`slider${disabled ? ' slider--disabled' : ''}`}>
      <span className="slider__label">
        <span>{label}</span>
        <span className="slider__value">{displayValue ?? value.toFixed(2)}</span>
      </span>
      <RangeSlider aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onValueChange={next => onChange(next)}
      />
    </Label>
  );
}


