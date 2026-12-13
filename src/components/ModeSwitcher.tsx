import { useEffect, useRef } from 'react';
import { LightingPicker } from './Lighting';
import { Layers, ChevronRight, Image, Disc3, Images, Mountain, Globe, Settings, GalleryHorizontalEnd } from 'lucide-react';
import { useLocale } from '../i18n';
import * as Popover from '@radix-ui/react-popover';
import { TabsList, TabsTrigger } from './ui/tabs';
import { Switch } from './ui/switch';
import { Crop } from 'lucide-react';

const icons = { card: Image, badge: Disc3, shikishi: Images, spire: Mountain };

export type AppMode = 'card' | 'shikishi' | 'spire' | 'badge';

type ModeOption = { id: AppMode; label: string };

const MODES: ModeOption[] = [
  { id: 'card', label: '卡牌展示' },
  { id: 'badge', label: '吧唧工坊' },
  { id: 'shikishi', label: '赛博色纸' },
  { id: 'spire', label: '杀戮尖塔' },
];

type ModeSwitcherProps = {
  onMaterial?: () => void;
  onCrop: () => void;
  onIntent: (mode: AppMode | 'crop') => void;
  mode: AppMode;
  grid: boolean;
  onGridChange: (checked: boolean) => void;
};

/**
 * Top-of-screen mode switcher for the collectible previews.
 */
export default function ModeSwitcher({ onMaterial, mode, grid, onGridChange, onCrop, onIntent }: ModeSwitcherProps) {
  const { t, locale, setLocale } = useLocale();
  const timer = useRef<number | undefined>(undefined);
  const cancel = () => window.clearTimeout(timer.current);
  useEffect(() => cancel, []);
  function intent(next: AppMode | 'crop') {
    cancel();
    if (next !== mode) timer.current = window.setTimeout(() => onIntent(next), 160);
  }
  const tabs = useRef<HTMLDivElement>(null);
  useEffect(() => {
    tabs.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ inline: 'nearest', block: 'nearest' });
  }, [mode, locale]);
  return (
    <div className="mode-switcher" role="group" aria-label={t('展示模式')}>
      <strong className="studio-brand">
        <GalleryHorizontalEnd />
        Card Studio
      </strong>
      <button
        type="button"
        className="mode-switcher__btn locale-toggle"
        lang={locale === 'en' ? 'zh-CN' : 'en'}
        onClick={() => setLocale(locale === 'en' ? 'zh-CN' : 'en')}
      >
        <Globe />
        {locale === 'en' ? '中文' : 'English'}
      </button>
      <button className="crop-launch" type="button" title={t('图片裁剪')} onClick={onCrop}
        onMouseEnter={() => intent('crop')} onMouseLeave={cancel} onFocus={() => intent('crop')} onBlur={cancel}>
        <Crop />
      </button>
      <Popover.Root>
        <Popover.Trigger className="studio-settings" title={t('显示设置')}><Settings /></Popover.Trigger>
        <Popover.Portal>
          <Popover.Content align="end" sideOffset={5} collisionPadding={8} aria-label={t('显示设置')}
            className="z-50 grid w-72 max-w-[calc(100vw-16px)] gap-3 rounded border border-solid border-studio-line bg-studio-panel p-3 text-xs text-studio-text shadow-lg">
            <label className="flex cursor-pointer items-center justify-between gap-4">
              {t('显示点阵')}<Switch checked={grid} onCheckedChange={onGridChange} />
            </label>
            <LightingPicker />
            {onMaterial && (
              <Popover.Close className="flex min-h-9 items-center gap-2 rounded hover:text-studio-accent" onClick={onMaterial}>
                <Layers size={16} aria-hidden />
                {t(mode === 'spire' ? '表面工艺' : '材质')}
                <ChevronRight size={16} className="ml-auto" aria-hidden />
              </Popover.Close>
            )}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
      <TabsList ref={tabs} className="mode-tabs flex border-0" aria-label={t('展示模式')}>
        {MODES.map((option) => {
          const Icon = icons[option.id];
          const active = option.id === mode;
          return (
            <TabsTrigger value={option.id}
              key={option.id}
              type="button"
              onMouseEnter={() => intent(option.id)} onMouseLeave={cancel}
              onFocus={() => intent(option.id)} onBlur={cancel}
              className={`mode-switcher__btn${active ? ' mode-switcher__btn--active' : ''}`}
            >
              <Icon />
              {t(option.label)}
            </TabsTrigger>
          );
        })}
      </TabsList>
    </div>
  );
}
