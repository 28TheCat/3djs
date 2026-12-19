import { Tabs, TabsContent } from '@/components/ui/tabs';
import { playSfx } from './audio/sfx';
import { Activity, lazy, Suspense, useState } from 'react';
import { EditContext, WorkbenchSessionContext, MaterialContext, type MaterialAction, type EditRequest } from './workbench/edit';
import { PreviewSession } from './previewSession';
import { preload } from 'react-dom';
import { useLocale } from './i18n';
import { COMMON_CARD, asset } from './data/cardAssets';
import { LightingProvider } from './components/Lighting';
import { DisplayMotionProvider } from './components/DisplayMotion';
import { GifProvider } from './components/CardGif';
import ModeSwitcher, { type AppMode } from './components/ModeSwitcher';
import SceneLoader from './components/SceneLoader';


const loaders = {
  card: () => import('./components/CardView'),
  badge: () => import('./components/BadgeView'),
  shikishi: () => import('./components/ShikishiView'),
  spire: () => {
    void import('./data/spirePreview').then(m => m.warmSpire()).catch(() => {});
    return import('./components/SpireCardEditor');
  },
  crop: () => import('./components/CropTool'),
};
const CardView = lazy(loaders.card);
const BadgeView = lazy(loaders.badge);
const ShikishiView = lazy(loaders.shikishi);
const SpireCardEditor = lazy(loaders.spire);
const CropTool = lazy(loaders.crop);

const Workbench = lazy(() => import('./workbench/Workbench'));
const editors = {
  card: <GifProvider><CardView /></GifProvider>,
  badge: <BadgeView />,
  shikishi: <ShikishiView />,
  spire: <GifProvider><SpireCardEditor /></GifProvider>,
} satisfies Record<AppMode, React.ReactNode>;

function Product({ mode, visit }: { mode: AppMode; visit: number | null }) {
  const [request, edit] = useState<EditRequest>();
  const close = () => edit(undefined);
  return (
    <EditContext value={edit}>
      <WorkbenchSessionContext value={{ request, close }}>
        <Activity mode={request && mode !== 'card' ? 'hidden' : 'visible'}>
          <PreviewSession value={request ? null : visit}>{editors[mode]}</PreviewSession>
        </Activity>
        {request && mode !== 'card' && <Workbench mode={mode} request={request} close={close} />}
      </WorkbenchSessionContext>
    </EditContext>
  );
}

function warmMode(mode: keyof typeof loaders) {
  if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
  void loaders[mode]().catch(() => {}); // A failed speculative import can retry on selection.
}

export default function App() {
  const [material, setMaterial] = useState<MaterialAction>();
  const [grid, setGrid] = useState(true);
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
    return view === 'badge' || view === 'shikishi' || view === 'spire' ? view : 'card';
  });

  const [visited, setVisited] = useState<AppMode[]>([mode]);
  const [visit, setVisit] = useState(0);

  function changeMode(next: AppMode) {
    if (next !== mode) {
      setVisited(previous => previous.includes(next) ? previous : [...previous, next]);
      setVisit(previous => previous + 1);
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
    <Tabs value={mode} onValueChange={next => { playSfx('mode_switch'); changeMode(next as AppMode); }}
      data-grid={grid} className="app-shell fixed inset-0 flex flex-col items-stretch bg-studio-base text-studio-text">
      <LightingProvider>
      <DisplayMotionProvider paused={!!cropping}>
      <ModeSwitcher onMaterial={material?.open} mode={mode} onIntent={warmMode} grid={grid} onGridChange={setGrid} onCrop={() => setCropping('overlay')} />
      {cropping && <Suspense fallback={loading}><CropTool onClose={closeCrop} /></Suspense>}
      <MaterialContext value={setMaterial}>
      <TabsContent value={mode} className="flex min-h-0 flex-1 flex-col pt-0">
        {/* Keep each visited draft and its undo stack, pausing effects while hidden. */}
        {visited.map(id => id === 'card' && cropping === 'standalone' ? null : (
          <Activity key={id} mode={id === mode ? 'visible' : 'hidden'}>
            <Suspense fallback={loading}><Product mode={id} visit={id === mode ? visit : null} /></Suspense>
          </Activity>
        ))}
      </TabsContent>
      </MaterialContext>
      </DisplayMotionProvider>
      </LightingProvider>
    </Tabs>
  );
}
