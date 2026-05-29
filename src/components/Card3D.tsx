import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import CardMesh from './CardMesh';
import { ALL_TEXTURE_PATHS, COMMON_CARD } from '../data/cardAssets';
import type { Preset } from '../data/cardPresets';
import type { DragRotationHandle } from '../hooks/useDragRotation';
import type { IntensitySettings } from './ControlsPanel';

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
};

export default function Card3D({
  flipped,
  onRequestFlip,
  drag,
  preset,
  intensity,
}: Card3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const flipPhase = useRef(0);
  const currentX = useRef(0);
  const currentY = useRef(0);

  const [commonFront, ultraFront, back, foilMask] = useTexture([
    ...ALL_TEXTURE_PATHS,
  ]);

  const front = preset.card === COMMON_CARD ? commonFront : ultraFront;

  useFrame((state, dt) => {
    const group = groupRef.current;
    if (!group) return;

    const t = state.clock.elapsedTime;
    const dragging = drag.isDragging.current;

    if (!dragging) {
      const idleX = Math.sin(t * IDLE_SPEED_X) * IDLE_AMPLITUDE_X;
      const idleY = Math.sin(t * IDLE_SPEED_Y + 0.7) * IDLE_AMPLITUDE_Y;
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

    const followRate = dragging ? DRAG_LERP_RATE : REST_LERP_RATE;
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
        foilMask={foilMask}
        uniforms={preset.uniforms}
        foilScale={intensity.foilScale}
        speedScale={intensity.speedScale}
        sparkles={preset.sparkles}
      />
    </group>
  );
}
