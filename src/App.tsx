import { lazy, Suspense, useState } from 'react';
import { preload } from 'react-dom';
import { useLocale } from './i18n';
import { COMMON_CARD, asset } from './data/cardAssets';
import { LightingProvider } from './components/Lighting';
import { GifProvider } from './components/CardGif';
import ModeSwitcher, { type AppMode } from './components/ModeSwitcher';
import SceneLoader from './components/SceneLoader';

// Keep component styles before the shared studio overrides, regardless of navigation order.
import './components/exterior-backdrop.css';
import './components/lighting.css';
import './components/rolling-draw.css';
import './components/crop-guide.css';
import './components/badge.css';
import './components/shikishi.css';
import './components/spire-card-editor.css';
import './components/image-cropper.css';

const loaders = {
  card: () => import('./components/CardView'),
  badge: () => import('./components/BadgeView'),
  pack: () => import('./components/RollingDraw'),
  shikishi: () => import('./components/ShikishiView'),
  spire: () => import('./components/SpireCardEditor'),
  crop: () => import('./components/CropTool'),
};
const CardView = lazy(loaders.card);
const BadgeView = lazy(loaders.badge);
const RollingDraw = lazy(loaders.pack);
const ShikishiView = lazy(loaders.shikishi);
const SpireCardEditor = lazy(loaders.spire);
const CropTool = lazy(loaders.crop);

function warmMode(mode: keyof typeof loaders) {
  if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
  void loaders[mode]().catch(() => {}); // A failed speculative import can retry on selection.
}

export default function App() {
  const [cropping, setCropping] = useState<'standalone' | 'overlay' | null>(() =>
    new URLSearchParams(location.search).get('view') === 'crop' ? 'standalone' : null,
  );
  function closeCrop() {
    const url = new URL(location.href);
    if (url.searchParams.get('view') === 'crop') {
      url.searchParams.delete('view');
      history.replaceState(null, '', url);
    }
    setCropping(null);
  }
  const [mode, setMode] = useState<AppMode>(() => {
    const view = new URLSearchParams(window.location.search).get('view');
    return view === 'pack' || view === 'badge' || view === 'shikishi' || view === 'spire' ? view : 'card';
  });

  function changeMode(next: AppMode) {
    if (next !== mode) {
      const url = new URL(window.location.href);
      if (next === 'card') url.searchParams.delete('view');
      else url.searchParams.set('view', next);
      window.history.replaceState(null, '', url);
    }
    setMode(next);
  }

  const { locale } = useLocale();
  const loading = <SceneLoader active label={locale === 'en' ? 'Loading…' : '加载中…'} />;
  if (mode === 'card' && cropping !== 'standalone' && new URLSearchParams(location.search).get('view') !== 'design') {
    for (const url of [COMMON_CARD.front, COMMON_CARD.back, COMMON_CARD.foilMask]) {
      preload(url, { as: 'image', crossOrigin: 'anonymous' });
    }
  } else if (mode === 'badge' || mode === 'shikishi') {
    preload(asset('shikishi/pink-heart.png'), { as: 'image' });
  }

  return (
    <div className="app-shell">
      <ModeSwitcher mode={mode} onIntent={warmMode} onModeChange={changeMode} onCrop={() => setCropping('overlay')} />
      {cropping && <Suspense fallback={loading}><CropTool onClose={closeCrop} /></Suspense>}
      <LightingProvider>
        <Suspense fallback={loading} key={mode}>
          {mode === 'badge' && <BadgeView />}
          {mode === 'card' && cropping !== 'standalone' && <GifProvider><CardView /></GifProvider>}
          {mode === 'pack' && <RollingDraw />}
          {mode === 'shikishi' && <ShikishiView />}
          {mode === 'spire' && <GifProvider><SpireCardEditor /></GifProvider>}
        </Suspense>
      </LightingProvider>
    </div>
  );
}
