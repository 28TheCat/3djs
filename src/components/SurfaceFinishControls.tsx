import { useLocale } from '../i18n';
import { PRESETS, PRESET_ORDER, type PresetId } from '../data/cardPresets';
import type { IntensitySettings } from './ControlsPanel';

type CardProps = { kind: 'card'; presetId: PresetId; onPresetChange: (id: PresetId) => void; intensity: IntensitySettings; onIntensityChange: (next: IntensitySettings) => void };
type BadgeProps = { kind: 'badge'; finish: string; onFinishChange: (finish: string) => void; strength: number; onStrengthChange: (strength: number) => void };
export default function SurfaceFinishControls(props: CardProps | BadgeProps) {
  const { t } = useLocale();
  if (props.kind === 'card') return <section className="surface-finish-controls">
    <div className="controls__row" role="tablist" aria-label={t('表面工艺')}>
      {PRESET_ORDER.map(id => <button key={id} type="button" role="tab" aria-selected={id===props.presetId}
        title={t(PRESETS[id].short)} className={`controls__btn${id===props.presetId?' controls__btn--active':''}`}
        onClick={()=>props.onPresetChange(id)}>{t(PRESETS[id].label)}</button>)}
    </div>
    <div className="controls__sliders">
      <label>{t('工艺强度')} <input type="range" min="0" max="2" step=".05" value={props.intensity.foilScale} disabled={props.presetId==='normal'} onChange={e=>props.onIntensityChange({...props.intensity,foilScale:+e.target.value})}/></label>
      <label>{t('流光速度')} <input type="range" min="0" max="2" step=".05" value={props.intensity.speedScale} disabled={props.presetId==='normal'} onChange={e=>props.onIntensityChange({...props.intensity,speedScale:+e.target.value})}/></label>
    </div>
  </section>;
  return <section className="surface-finish-controls">
    <label>{t('表面工艺')} <select value={props.finish} onChange={e=>props.onFinishChange(e.target.value)}>
      <option value="aurora">{t('极光覆膜')}</option><option value="stamp">{t('哑面＋局部全息烫箔')}</option><option value="stars">{t('星星全息膜')}</option><option value="glitter">{t('碎闪全息膜')}</option><option value="none">{t('无纹样')}</option>
    </select></label>
    <label>{t('工艺强度')} <input type="range" min="0" max="1.5" step=".05" value={props.strength} onChange={e=>props.onStrengthChange(+e.target.value)}/></label>
  </section>;
}
