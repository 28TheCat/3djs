import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Slider as RangeSlider } from '@/components/ui/slider';
import { rigs, useLighting } from './Lighting';
import { lightSwatches, type Lighting } from '../data/lighting';
import { useLocale } from '../i18n';

export default function LightingControls({ value, onChange }: {
  value: Lighting;
  onChange: (patch: Lighting) => void;
}) {
  const { t } = useLocale();
  const { rig, select } = useLighting();
  const ev = value.exposure ?? 0;
  return (
    <section className="card-lighting" aria-label={t('环境打光')}>
      <div className="card-lighting__title">
        <strong>{t('环境打光')}</strong>
        <Button type="button" onClick={() => { select(0); onChange({ exposure: 0 }); }}>{t('重置打光')}</Button>
      </div>
      <ToggleGroup type="single" aria-label={t('环境打光')} value={String(rig.id)}
        onValueChange={id => { if (id) select(Number(id)); }} className="card-lighting__choices">
        {rigs.map(({ name: label, id: mode }) => (
          <ToggleGroupItem key={label} value={String(mode)}>
            <span style={{ background: lightSwatches[mode] }} />{t(label)}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <Label>
        {t('曝光')}
        <RangeSlider aria-label={t('曝光')} min={-1} max={1} step={0.05} value={ev}
          onValueChange={next => onChange({ exposure: next })} />
        <output>{ev > 0 ? '+' : ''}{ev.toFixed(2)} EV</output>
      </Label>
    </section>
  );
}
