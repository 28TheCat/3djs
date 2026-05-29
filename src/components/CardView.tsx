import { useCallback, useRef, useState } from 'react';
import CardViewer from './CardViewer';
import ControlsPanel, { type IntensitySettings } from './ControlsPanel';
import { useDragRotation } from '../hooks/useDragRotation';
import { PRESETS, type PresetId } from '../data/cardPresets';

const DEFAULT_INTENSITY: IntensitySettings = {
  foilScale: 1,
  speedScale: 1,
};

/**
 * Self-contained "Card Render Preview" mode. This is the original App body,
 * lifted into its own component so each mode owns its scene host + drag hook
 * and re-initialises cleanly every time you switch modes.
 */
export default function CardView() {
  const [flipped, setFlipped] = useState(false);
  const [presetId, setPresetId] = useState<PresetId>('normal');
  const [intensity, setIntensity] =
    useState<IntensitySettings>(DEFAULT_INTENSITY);
  const toggleFlip = useCallback(() => setFlipped((prev) => !prev), []);

  const sceneHostRef = useRef<HTMLDivElement | null>(null);
  const drag = useDragRotation({ hostRef: sceneHostRef });

  const preset = PRESETS[presetId];

  return (
    <>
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
    </>
  );
}
