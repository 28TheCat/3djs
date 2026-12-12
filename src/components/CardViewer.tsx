import { Suspense, useLayoutEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Sparkles } from '@react-three/drei';
import Card3D from './Card3D';
import ExteriorBackdrop from './ExteriorBackdrop';
import SceneLoader from './SceneLoader';
import type { DragRotationHandle } from '../hooks/useDragRotation';
import type { Preset } from '../data/cardPresets';
import type { IntensitySettings } from './ControlsPanel';
import type { CardSize } from '../data/cardSize';
import { MathUtils, PerspectiveCamera, Vector2 } from 'three';

const PEDESTAL_HEIGHT = 0.24;
const CARD_CLEARANCE = 0.065;
const PEDESTAL_PROFILE = [
  [0, -1], [0.87, -1], [1, -0.82], [1, -0.62],
  [0.96, -0.57], [0.96, -0.5], [0.99, -0.45], [0.98, -0.18],
  [0.89, 0], [0, 0],
].map(([radius, y]) => new Vector2(radius, y));

function getPedestalRadius(width: number, height: number) {
  return Math.max(width * 0.66, height * 0.35);
}

function FitCamera({ width, height, exterior }: CardSize & { exterior: boolean }) {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  useLayoutEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const aspect = size.width / Math.max(size.height, 1);
    const halfFov = MathUtils.degToRad(camera.fov / 2);
    const radius = exterior ? getPedestalRadius(width, height) : 0;
    const pedestalDrop = exterior ? CARD_CLEARANCE + PEDESTAL_HEIGHT : 0;
    const halfWidth = Math.max(width / 2, radius) + 0.12;
    const halfHeight = (height + pedestalDrop) / 2 + 0.08;
    const requiredHalfHeight = Math.max(halfHeight, halfWidth / Math.max(aspect, 0.01));
    const distance = Math.max(3.2, requiredHalfHeight / Math.tan(halfFov) + radius * 0.75);
    const centerY = -pedestalDrop / 2;
    camera.position.set(0, centerY + (exterior ? distance * 0.16 : 0), distance);
    camera.lookAt(0, centerY, 0);
    camera.updateMatrixWorld();
  }, [camera, size.width, size.height, width, height, exterior]);
  return null;
}

function StonePedestal({ width, height }: CardSize) {
  const radius = getPedestalRadius(width, height);
  const top = -height / 2 - CARD_CLEARANCE;
  return (
    <>
      <mesh position={[0, top, 0]} scale={[radius, PEDESTAL_HEIGHT, radius * 0.65]}>
        <latheGeometry args={[PEDESTAL_PROFILE, 24]} />
        <meshStandardMaterial color="#5b4c4b" roughness={0.91} />
      </mesh>
      <ContactShadows
        position={[0, top + 0.003, 0]}
        width={radius * 1.65}
        height={radius * 1.03}
        opacity={0.68}
        blur={2.5}
        far={height + CARD_CLEARANCE}
        resolution={256}
      />
    </>
  );
}

type CardViewerProps = {
  flipped: boolean;
  onRequestFlip: () => void;
  drag: DragRotationHandle;
  preset: Preset;
  intensity: IntensitySettings;
  frontUrl: string;
  backUrl: string;
  cardSize: CardSize;
  cornerRadius: number;
  exterior: boolean;
  wallpaperIdleMotion?: boolean;
};

export default function CardViewer({
  flipped,
  onRequestFlip,
  drag,
  preset,
  intensity,
  frontUrl,
  backUrl,
  cardSize,
  cornerRadius,
  exterior,
  wallpaperIdleMotion,
}: CardViewerProps) {
  return (
    <>
      {exterior && <ExteriorBackdrop />}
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
        <FitCamera {...cardSize} exterior={exterior} />
        <ambientLight intensity={0.48} />
        <directionalLight
          position={[2.8, 3.2, 4]}
          intensity={1.35}
          color={exterior ? '#ffe0b8' : '#ffffff'}
        />
        <directionalLight
          position={[-3, 1.5, -2]}
          intensity={0.65}
          color="#9bb6ff"
        />

        <Sparkles
          count={24}
          scale={[3.2, 3.6, 0.4]}
          size={2.4}
          speed={0.18}
          opacity={0.22}
          color={exterior ? '#ffd29a' : '#bcd1ff'}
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
            frontUrl={frontUrl}
            backUrl={backUrl}
            cardSize={cardSize}
            cornerRadius={cornerRadius}
            wallpaperIdleMotion={wallpaperIdleMotion}
          />
        </Suspense>

        {exterior ? <StonePedestal {...cardSize} /> : <ContactShadows
          position={[0, -0.92, 0]}
          opacity={0.72}
          scale={4}
          blur={2.6}
          far={1.6}
          resolution={1024}
          color="#000000"
        />}
      </Canvas>
      <SceneLoader />
    </>
  );
}
