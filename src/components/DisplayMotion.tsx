import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useLocale } from '../i18n';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { Slider } from './ui/slider';

const defaults = { follow: true, float: true, spin: false, flip: true, speed: 1, amount: 1 };
export type MotionSettings = typeof defaults;
const key = 'studio.displayMotion.v1';
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
function initial() {
  const settings = { ...defaults };
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? '{}');
    for (const k of ['follow', 'float', 'spin', 'flip'] as const) {
      if (typeof saved[k] === 'boolean') settings[k] = saved[k];
    }
    for (const k of ['speed', 'amount'] as const) {
      if (Number.isFinite(saved[k])) settings[k] = Math.max(.25, Math.min(2, saved[k]));
    }
  } catch { /* Storage may be unavailable. */ }
  return settings;
}

const Settings = createContext(defaults);
const Controls = createContext({ settings: defaults, update: (_: MotionSettings) => {}, reducedMotion: false });
export const useDisplayMotion = () => useContext(Settings);

export function DisplayMotionProvider({ children, paused }: { children: ReactNode; paused: boolean }) {
  const [settings, update] = useState(initial);
  const [reducedMotion, setReduced] = useState(reduced.matches);
  useEffect(() => {
    const sync = () => setReduced(reduced.matches);
    reduced.addEventListener('change', sync);
    return () => reduced.removeEventListener('change', sync);
  }, []);
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(settings)); } catch { /* Keep session settings. */ }
  }, [settings]);
  const effective = paused || reducedMotion
    ? { ...settings, spin: false, float: false, flip: settings.flip && !reducedMotion }
    : settings;
  return <Controls value={{ settings, update, reducedMotion }}>
    <Settings value={effective}>{children}</Settings>
  </Controls>;
}

export function DisplayMotionControls() {
  const { t } = useLocale();
  const { settings, update, reducedMotion } = useContext(Controls);
  return <section className="grid gap-2 border-0 border-t border-solid border-studio-line pt-2">
    <div className="flex items-center justify-between">
      <strong>{t('展示动效')}</strong>
      <Button variant="ghost" size="compact" className="text-xs text-studio-muted" onClick={() => update(defaults)}>{t('恢复默认')}</Button>
    </div>
    {([['follow','鼠标跟随'], ['float','自动浮动'], ['spin','自动旋转'], ['flip','翻面动画']] as const).map(([id, name]) =>
      <Label key={id} className="flex min-h-7 cursor-pointer items-center justify-between">
        {t(name)}<Switch checked={settings[id]} disabled={reducedMotion && id !== 'follow'}
          onCheckedChange={value => update({ ...settings, [id]: value })} />
      </Label>)}
    {reducedMotion && <span className="text-studio-muted">{t('系统已开启减少动态效果')}</span>}
    {([['speed','动效速度'], ['amount','倾斜与浮动幅度']] as const).map(([id, name]) =>
      <div key={id}>
        <div className="flex justify-between">{t(name)}<output className="tabular-nums text-studio-accent">{Math.round(settings[id] * 100)}%</output></div>
        <Slider aria-label={t(name)} min={.25} max={2} step={.05} value={settings[id]}
          onValueChange={value => update({ ...settings, [id]: value })} />
      </div>)}
  </section>;
}
