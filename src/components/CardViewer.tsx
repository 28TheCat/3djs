import { Suspense, useLayoutEffect } from 'react';
import PreviewCanvas from './PreviewCanvas';
import { useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Sparkles, useProgress } from '@react-three/drei';
import { useLocale } from '../i18n';
import Card3D from './Card3D';
import ExteriorBackdrop from './ExteriorBackdrop';
import SceneLoader from './SceneLoader';
import type { DragRotationHandle } from '../hooks/useDragRotation';
import type { Preset } from '../data/cardPresets';
import type { IntensitySettings } from './ControlsPanel';
import type { CardSize } from '../data/cardSize';
import { MathUtils, PerspectiveCamera } from 'three';
import FlatStand from './FlatStand';
import type { StandStyle } from '../data/standStyles';
import CardStand, { standDimensions } from './CardStand';

function FitCamera({ width, height, exterior, stand }: CardSize & { exterior: boolean; stand?: StandStyle }) {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  useLayoutEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const aspect = size.width / Math.max(size.height, 1);
    const halfFov = MathUtils.degToRad(camera.fov / 2);
    const base = standDimensions({ width, height });
    const solid = stand === 'solid';
    const flat = stand && stand !== 'none' && !solid;
    const radius = solid ? base.radius : 0;
    const pedestalDrop = solid ? base.drop : flat ? 0.22 : 0;
    const halfWidth = Math.max(width * (flat ? 0.62 : 0.5), radius) + 0.12;
    const halfHeight = (height + pedestalDrop) / 2 + 0.08;
    const requiredHalfHeight = Math.max(halfHeight, halfWidth / Math.max(aspect, 0.01));
    const distance = Math.max(3.2, requiredHalfHeight / Math.tan(halfFov) + radius * 0.75);
    // Keep the base near the same screen position as the card floats higher.
    // Keep a fixed lower resting position with room above for the flip.
    const offset = flat ? Math.min(height * 0.095, 0.14) : 0;
    const centerY = offset - pedestalDrop / 2 - (solid ? base.gap * 0.25 : 0);
    camera.position.set(0, centerY + (exterior ? distance * 0.16 : solid ? distance * 0.05 : 0), distance);
    camera.lookAt(0, centerY, 0);
    camera.updateMatrixWorld();
  }, [camera, size.width, size.height, width, height, exterior, stand]);
  return null;
}

type CardViewerProps = {
  flipped: boolean;
  onRequestFlip: () => void;
  drag: DragRotationHandle;
  preset: Preset;
  intensity: IntensitySettings;
  frontUrl: string | import('three').CanvasTexture;
  backUrl: string;
  backWidthScale?: number;
  cardSize: CardSize;
  cornerRadius: number;
  exterior: boolean;
  stand?: StandStyle;
  wallpaperIdleMotion?: boolean;
  loadingLabel?: string;
};

export default function CardViewer({
  flipped,
  onRequestFlip,
  drag,
  preset,
  intensity,
  frontUrl,
  backUrl,
  backWidthScale,
  cardSize,
  cornerRadius,
  exterior,
  stand,
  wallpaperIdleMotion,
  loadingLabel,
}: CardViewerProps) {
  const active = useProgress((state) => state.active);
  const { t } = useLocale();
  return (
    <>
      {exterior && <ExteriorBackdrop />}
      <PreviewCanvas
        shadows
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        camera={{ position: [0, 0, 3.2], fov: 32, near: 0.1, far: 50 }}
      >
        <FitCamera {...cardSize} exterior={exterior} stand={stand} />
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
          {stand === 'solid' && typeof frontUrl === 'string' && (
            <Environment
              files={import.meta.env.BASE_URL + 'hdri/studio_small_03_1k.hdr'}
              environmentIntensity={0.45}
            />
          )}
          <Card3D
            flipped={flipped}
            onRequestFlip={onRequestFlip}
            drag={drag}
            preset={preset}
            intensity={intensity}
            frontUrl={frontUrl}
            backUrl={backUrl}
            backWidthScale={backWidthScale}
            cardSize={cardSize}
            cornerRadius={cornerRadius}
            wallpaperIdleMotion={wallpaperIdleMotion}
          />
        </Suspense>

        {stand === 'solid' ? <CardStand size={cardSize} exterior={exterior} />
          : stand === 'none' ? null
          : stand ? <FlatStand style={stand} size={cardSize} exterior={exterior} />
          : <ContactShadows
          position={[0, -0.92, 0]}
          opacity={0.72}
          scale={4}
          blur={2.6}
          far={1.6}
          resolution={1024}
          color="#000000"
        />}
      </PreviewCanvas>
      <SceneLoader active={active || !!loadingLabel} label={loadingLabel ?? t('正在加载卡牌')} />
    </>
  );
}
