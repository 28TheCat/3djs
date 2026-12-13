import * as ToggleGroup from '@radix-ui/react-toggle-group';
import { Select, SelectItem } from '@/components/ui/select';
import { Slider as RangeSlider } from '@/components/ui/slider';
import { useLocale } from '../i18n';
import { PRESETS, PRESET_ORDER, type PresetId } from '../data/cardPresets';
import type { IntensitySettings } from './ControlsPanel';

type CardProps = { kind: 'card'; presetId: PresetId; onPresetChange: (id: PresetId) => void; intensity: IntensitySettings; onIntensityChange: (next: IntensitySettings) => void };
type BadgeProps = { kind: 'badge'; finish: string; onFinishChange: (finish: string) => void; strength: number; onStrengthChange: (strength: number) => void };
export default function SurfaceFinishControls(props: CardProps | BadgeProps) {
  const { t } = useLocale();
  if (props.kind === 'card') return <section className="surface-finish-controls">
    <ToggleGroup.Root type="single" value={props.presetId} onValueChange={id => { if (id) props.onPresetChange(id as PresetId); }} className="controls__row" aria-label={t('材质')}>
      {PRESET_ORDER.map(id => <ToggleGroup.Item key={id} value={id}
        title={t(PRESETS[id].short)} className="controls__btn"
        >{t(PRESETS[id].label)}</ToggleGroup.Item>)}
    </ToggleGroup.Root>
    <div className="controls__sliders">
      <label>{t('材质强度')} <RangeSlider aria-label={t('材质强度')} min={0} max={2} step={.05} value={props.intensity.foilScale} disabled={props.presetId==='normal'} onValueChange={next =>props.onIntensityChange({...props.intensity,foilScale:next})}/></label>
      <label>{t('流光速度')} <RangeSlider aria-label={t('流光速度')} min={0} max={2} step={.05} value={props.intensity.speedScale} disabled={props.presetId==='normal'} onValueChange={next =>props.onIntensityChange({...props.intensity,speedScale:next})}/></label>
    </div>
  </section>;
  return <section className="surface-finish-controls">
    <label>{t('材质')} <Select value={props.finish} onValueChange={next =>props.onFinishChange(next)}>
      <SelectItem value="aurora">{t('极光覆膜')}</SelectItem><SelectItem value="stamp">{t('哑面＋局部全息烫箔')}</SelectItem><SelectItem value="stars">{t('星星全息膜')}</SelectItem><SelectItem value="glitter">{t('碎闪全息膜')}</SelectItem><SelectItem value="none">{t('无纹样')}</SelectItem>
    </Select></label>
    <label>{t('材质强度')} <RangeSlider aria-label={t('材质强度')} min={0} max={1.5} step={.05} value={props.strength} onValueChange={next =>props.onStrengthChange(next)}/></label>
  </section>;
}
