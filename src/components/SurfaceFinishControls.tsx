import { Slider as StudioSlider } from './StudioSlider';
import { Label } from '@/components/ui/label';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Select, SelectItem } from '@/components/ui/select';
import { useLocale } from '../i18n';
import { PRESETS, PRESET_ORDER, type PresetId } from '../data/cardPresets';
import type { IntensitySettings } from './ControlsPanel';

type CardProps = { kind: 'card'; presetId: PresetId; onPresetChange: (id: PresetId) => void; intensity: IntensitySettings; onIntensityChange: (next: IntensitySettings) => void };
type BadgeProps = { kind: 'badge'; finish: string; onFinishChange: (finish: string) => void; strength: number; onStrengthChange: (strength: number) => void };
export const badgeFinishNames: Record<string, string> = {
  aurora: '极光覆膜', stamp: '哑面＋局部全息烫箔', stars: '星星全息膜',
  glitter: '碎闪全息膜', none: '无纹样',
};
export default function SurfaceFinishControls(props: CardProps | BadgeProps) {
  const { t } = useLocale();
  if (props.kind === 'card') return <section className="surface-finish-controls">
    <ToggleGroup type="single" value={props.presetId} onValueChange={id => { if (id) props.onPresetChange(id as PresetId); }} className="controls__row" aria-label={t('材质')}>
      {PRESET_ORDER.map(id => <ToggleGroupItem key={id} value={id}
        title={t(PRESETS[id].short)} className="controls__btn"
        >{t(PRESETS[id].label)}</ToggleGroupItem>)}
    </ToggleGroup>
    <div className="controls__sliders">
      <StudioSlider label={t('材质强度')}  min={0} max={2} step={.05} value={props.intensity.foilScale} disabled={props.presetId==='normal'} onChange={next =>props.onIntensityChange({...props.intensity,foilScale:next})} />
      <StudioSlider label={t('流光速度')}  min={0} max={2} step={.05} value={props.intensity.speedScale} disabled={props.presetId==='normal'} onChange={next =>props.onIntensityChange({...props.intensity,speedScale:next})} />
    </div>
  </section>;
  return <section className="surface-finish-controls">
    <Label>{t('材质')} <Select value={props.finish} onValueChange={next =>props.onFinishChange(next)}>
      {Object.entries(badgeFinishNames).map(([value, name]) => <SelectItem key={value} value={value}>{t(name)}</SelectItem>)}
    </Select></Label>
    <StudioSlider label={t('材质强度')}  min={0} max={1.5} step={.05} value={props.strength} onChange={next =>props.onStrengthChange(next)} />
  </section>;
}
