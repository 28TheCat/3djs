import { Label } from '@/components/ui/label';
import { Select, SelectItem } from '@/components/ui/select';
import { createContext, useContext, useState, type ReactNode } from 'react';
import { Sun } from 'lucide-react';
import { useLocale } from '../i18n';

export const rigs = [
  { id: 0, name: '经典棚拍', key: '#ffffff', fill: '#9bb6ff', direction: [.55, .65, .9] },
  { id: 1, name: '柔光箱', key: '#fffaf4', fill: '#eef6ff', direction: [-.28, .32, 1] },
  { id: 2, name: '落日斜照', key: '#ffae60', fill: '#a290ed', direction: [-.95, .42, .6] },
  { id: 3, name: '冷月轮廓', key: '#84caff', fill: '#677efa', direction: [.85, .72, .35] },
  { id: 4, name: '霓虹双灯', key: '#ff459e', fill: '#26eaff', direction: [-1, .1, .52] },
  { id: 5, name: '舞台追光', key: '#ffe6af', fill: '#7888be', direction: [.1, .95, .8] },
] as const;

const Lighting = createContext<{ rig: typeof rigs[number]; select: (id: number) => void }>({
  rig: rigs[0], select: () => {},
});
export const useLighting = () => useContext(Lighting);

export function LightingProvider({ children }: { children: ReactNode }) {
  const [id, select] = useState(0);
  return <Lighting.Provider value={{ rig: rigs[id], select }}>{children}</Lighting.Provider>;
}

export function LightingPicker() {
  const { t } = useLocale();
  const { rig, select } = useLighting();
  return <Label className="lighting-picker">
    <Sun size={16} color={rig.key} aria-hidden />
    {t('环境打光')}
    <Select aria-label={t('环境打光')} value={rig.id} onValueChange={next => select(Number(next))}>
      {rigs.map(item => <SelectItem value={item.id} key={item.id}>{t(item.name)}</SelectItem>)}
    </Select>
  </Label>;
}
