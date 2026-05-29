import { useState } from 'react';
import CardView from './components/CardView';
import ModeSwitcher, { type AppMode } from './components/ModeSwitcher';
import PackOpeningView from './components/pack/PackOpeningView';

export default function App() {
  const [mode, setMode] = useState<AppMode>('card');

  return (
    <div className="app-shell">
      <ModeSwitcher mode={mode} onModeChange={setMode} />
      {mode === 'card' ? <CardView /> : <PackOpeningView />}
    </div>
  );
}
