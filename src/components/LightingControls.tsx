import { rigs, useLighting } from './Lighting';
import { lightSwatches, type Lighting } from '../data/lighting';
import { useLocale } from '../i18n';
import './lighting.css';

export default function LightingControls({ value, onChange }: {
  value: Lighting;
  onChange: (patch: Lighting) => void;
}) {
  const { t } = useLocale();
  const { rig, select } = useLighting();
  const ev = value.exposure ?? 0;
  return (
    <section className="card-lighting" aria-label={t('卡片打光')}>
      <div className="card-lighting__title">
        <strong>{t('卡片打光')}</strong>
        <button type="button" onClick={() => { select(0); onChange({ exposure: 0 }); }}>{t('重置打光')}</button>
      </div>
      <div className="card-lighting__choices">
        {rigs.map(({ name: label, id: mode }) => (
          <button key={label} type="button" aria-pressed={rig.id === mode}
            onClick={() => select(mode)}>
            <span style={{ background: lightSwatches[mode] }} />{t(label)}
          </button>
        ))}
      </div>
      <label>
        {t('曝光')}
        <input type="range" min="-1" max="1" step="0.05" value={ev}
          onChange={e => onChange({ exposure: Number(e.target.value) })} />
        <output>{ev > 0 ? '+' : ''}{ev.toFixed(2)} EV</output>
      </label>
    </section>
  );
}
