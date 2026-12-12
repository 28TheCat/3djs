import { useState } from 'react';
import CardView from './components/CardView';
import ModeSwitcher, { type AppMode } from './components/ModeSwitcher';
import PackOpeningView from './components/pack/PackOpeningView';
import LenticularTicketView from './components/LenticularTicketView';
import BadgeView from './components/BadgeView';
import ShikishiView from './components/ShikishiView';
import SpireCardEditor from './components/SpireCardEditor';

export default function App() {
  const [mode, setMode] = useState<AppMode>(() => {
    const view = new URLSearchParams(window.location.search).get('view');
    return view === 'badge' || view === 'ticket' || view === 'shikishi' || view === 'spire' ? view : 'card';
  });

  function changeMode(next: AppMode) {
    if (next !== mode) {
      const url = new URL(window.location.href);
      if (next === 'card' || next === 'pack') url.searchParams.delete('view');
      else url.searchParams.set('view', next);
      window.history.replaceState(null, '', url);
    }
    setMode(next);
  }

  return (
    <div className="app-shell">
      <ModeSwitcher mode={mode} onModeChange={changeMode} />
      {mode === 'badge' && <BadgeView />}
      {mode === 'card' && <CardView />}
      {mode === 'pack' && <PackOpeningView />}
      {mode === 'ticket' && <LenticularTicketView />}
      {mode === 'shikishi' && <ShikishiView />}
      {mode === 'spire' && <SpireCardEditor />}
    </div>
  );
}
