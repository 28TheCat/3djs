import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import CardMesh from './CardMesh';
import { COMMON_CARD } from '../data/cardAssets';
import type { Preset } from '../data/cardPresets';
import type { DragRotationHandle } from '../hooks/useDragRotation';
import type { IntensitySettings } from './ControlsPanel';
import type { CardSize } from '../data/cardSize';

const DRAG_LERP_RATE = 10;
const REST_LERP_RATE = 3.6;
const TARGET_DECAY_RATE = 2.0;
const FLIP_LERP_RATE = 6.5;

const IDLE_AMPLITUDE_X = 0.028;
const IDLE_AMPLITUDE_Y = 0.042;
const IDLE_SPEED_X = 0.5;
const IDLE_SPEED_Y = 0.4;

type Card3DProps = {
  flipped: boolean;
  onRequestFlip: () => void;
  drag: DragRotationHandle;
  preset: Preset;
  intensity: IntensitySettings;
  frontUrl: string;
  backUrl: string;
  cardSize: CardSize;
  cornerRadius: number;
  wallpaperIdleMotion?: boolean;
};

export default function Card3D({
  flipped,
  onRequestFlip,
  drag,
  preset,
  intensity,
  frontUrl,
  backUrl,
  cardSize,
  cornerRadius,
  wallpaperIdleMotion,
}: Card3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const flipPhase = useRef(0);
  const currentX = useRef(0);
  const currentY = useRef(0);

  const [front, back, foilMask] = useTexture([frontUrl, backUrl, COMMON_CARD.foilMask]);

  useFrame((state, dt) => {
    const group = groupRef.current;
    if (!group) return;

    const t = state.clock.elapsedTime;
    const followingPointer = drag.isDragging.current || drag.isHovering.current;

    if (!followingPointer) {
      const idleX = wallpaperIdleMotion === false ? 0 : Math.sin(t * IDLE_SPEED_X) * IDLE_AMPLITUDE_X;
      const idleY = wallpaperIdleMotion === false ? 0 : Math.sin(t * IDLE_SPEED_Y + 0.7) * IDLE_AMPLITUDE_Y;
      const decay = 1 - Math.exp(-dt * TARGET_DECAY_RATE);
      drag.targetX.current = THREE.MathUtils.lerp(
        drag.targetX.current,
        idleX,
        decay,
      );
      drag.targetY.current = THREE.MathUtils.lerp(
        drag.targetY.current,
        idleY,
        decay,
      );
    }

    const followRate = followingPointer ? DRAG_LERP_RATE : REST_LERP_RATE;
    const k = 1 - Math.exp(-dt * followRate);
    currentX.current = THREE.MathUtils.lerp(
      currentX.current,
      drag.targetX.current,
      k,
    );
    currentY.current = THREE.MathUtils.lerp(
      currentY.current,
      drag.targetY.current,
      k,
    );

    flipPhase.current = THREE.MathUtils.lerp(
      flipPhase.current,
      flipped ? 1 : 0,
      1 - Math.exp(-dt * FLIP_LERP_RATE),
    );

    group.rotation.x = currentX.current;
    group.rotation.y = currentY.current + flipPhase.current * Math.PI;
    const idleHeight = wallpaperIdleMotion && !followingPointer ? Math.sin(t * 0.9) * 0.035 : 0;
    group.position.y = THREE.MathUtils.lerp(group.position.y, idleHeight, k);
  });

  return (
    <group
      ref={groupRef}
      onDoubleClick={(e) => {
        e.stopPropagation();
        onRequestFlip();
      }}
    >
      <CardMesh
        frontTex={front}
        backTex={back}
        cardSize={cardSize}
        cornerRadius={cornerRadius}
        customFront={frontUrl.startsWith('data:')}
        customBack={backUrl.startsWith('data:')}
        foilMask={foilMask}
        uniforms={preset.uniforms}
        foilScale={intensity.foilScale}
        speedScale={intensity.speedScale}
        sparkles={preset.sparkles}
      />
    </group>
  );
}
