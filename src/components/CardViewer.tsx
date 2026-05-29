import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Sparkles } from '@react-three/drei';
import Card3D from './Card3D';
import SceneLoader from './SceneLoader';
import type { DragRotationHandle } from '../hooks/useDragRotation';
import type { Preset } from '../data/cardPresets';
import type { IntensitySettings } from './ControlsPanel';

type CardViewerProps = {
  flipped: boolean;
  onRequestFlip: () => void;
  drag: DragRotationHandle;
  preset: Preset;
  intensity: IntensitySettings;
};

export default function CardViewer({
  flipped,
  onRequestFlip,
  drag,
  preset,
  intensity,
}: CardViewerProps) {
  return (
    <>
      <Canvas
        shadows
        dpr={[1, 2]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        camera={{ position: [0, 0, 3.2], fov: 32, near: 0.1, far: 50 }}
      >
        <ambientLight intensity={0.35} />
        <directionalLight
          position={[2.8, 3.2, 4]}
          intensity={1.05}
          color="#ffffff"
        />
        <directionalLight
          position={[-3, 1.5, -2]}
          intensity={0.45}
          color="#9bb6ff"
        />

        {/* Subtle ambient dust behind the card -- always on for atmosphere. */}
        <Sparkles
          count={24}
          scale={[3.2, 3.6, 0.4]}
          size={2.4}
          speed={0.18}
          opacity={0.22}
          color="#bcd1ff"
          position={[0, 0, -0.6]}
        />

        <Suspense fallback={null}>
          <Environment preset="studio" environmentIntensity={0.45} />
          <Card3D
            flipped={flipped}
            onRequestFlip={onRequestFlip}
            drag={drag}
            preset={preset}
            intensity={intensity}
          />
        </Suspense>

        <ContactShadows
          position={[0, -0.92, 0]}
          opacity={0.55}
          scale={4}
          blur={2.6}
          far={1.6}
          resolution={1024}
          color="#000000"
        />
      </Canvas>
      <SceneLoader />
    </>
  );
}
