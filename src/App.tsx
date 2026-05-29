import { useCallback, useRef, useState } from 'react';
import CardViewer from './components/CardViewer';
import ControlsPanel, {
  type IntensitySettings,
} from './components/ControlsPanel';
import { useDragRotation } from './hooks/useDragRotation';
import { PRESETS, type PresetId } from './data/cardPresets';

const DEFAULT_INTENSITY: IntensitySettings = {
  foilScale: 1,
  speedScale: 1,
};

export default function App() {
  const [flipped, setFlipped] = useState(false);
  const [presetId, setPresetId] = useState<PresetId>('normal');
  const [intensity, setIntensity] = useState<IntensitySettings>(DEFAULT_INTENSITY);
  const toggleFlip = useCallback(() => setFlipped((prev) => !prev), []);

  const sceneHostRef = useRef<HTMLDivElement | null>(null);
  const drag = useDragRotation({ hostRef: sceneHostRef });

  const preset = PRESETS[presetId];

  return (
    <div className="app-shell">
      <h1 className="app-title">Premium Card Renderer</h1>
      <div className="scene-host" ref={sceneHostRef}>
        <CardViewer
          flipped={flipped}
          onRequestFlip={toggleFlip}
          drag={drag}
          preset={preset}
          intensity={intensity}
        />
      </div>
      <ControlsPanel
        flipped={flipped}
        onFlip={toggleFlip}
        presetId={presetId}
        onPresetChange={setPresetId}
        intensity={intensity}
        onIntensityChange={setIntensity}
      />
    </div>
  );
}
