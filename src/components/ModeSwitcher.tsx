import { useEffect, useRef } from 'react';
import { Image, Disc3, GalleryHorizontal, Images, Mountain, Globe, Settings, GalleryHorizontalEnd } from 'lucide-react';
import { useLocale } from '../i18n';
import { playSfx } from '../audio/sfx';
import { Crop } from 'lucide-react';

const icons = { card: Image, badge: Disc3, pack: GalleryHorizontal, shikishi: Images, spire: Mountain };

export type AppMode = 'card' | 'pack' | 'shikishi' | 'spire' | 'badge';

type ModeOption = { id: AppMode; label: string };

const MODES: ModeOption[] = [
  { id: 'card', label: '卡牌展示' },
  { id: 'badge', label: '吧唧工坊' },
  { id: 'pack', label: '滚动抽卡' },
  { id: 'shikishi', label: '赛博色纸' },
  { id: 'spire', label: '杀戮尖塔' },
];

type ModeSwitcherProps = {
  onCrop: () => void;
  onIntent: (mode: AppMode | 'crop') => void;
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
};

/**
 * Top-of-screen mode switcher for the collectible previews.
 */
export default function ModeSwitcher({ mode, onModeChange, onCrop, onIntent }: ModeSwitcherProps) {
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
      <button className="studio-settings" popoverTarget="studio-options" title={t('显示设置')}>
        <Settings />
      </button>
      <div id="studio-options" popover="auto">
        <label>
          <input type="checkbox" defaultChecked /> {t('显示点阵')}
        </label>
      </div>
      <div ref={tabs} className="mode-tabs" role="tablist" aria-label={t('展示模式')}>
        {MODES.map((option) => {
          const Icon = icons[option.id];
          const active = option.id === mode;
          return (
            <button
              key={option.id}
              type="button"
              role="tab"
              aria-selected={active}
              onMouseEnter={() => intent(option.id)} onMouseLeave={cancel}
              onFocus={() => intent(option.id)} onBlur={cancel}
              className={`mode-switcher__btn${active ? ' mode-switcher__btn--active' : ''}`}
              onClick={() => {
                if (active) return;
                playSfx('mode_switch');
                onModeChange(option.id);
              }}
            >
              <Icon />
              {t(option.label)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
