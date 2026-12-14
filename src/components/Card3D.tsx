import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import CardMesh from './CardMesh';
import { COMMON_CARD, DEFAULT_CARD_BACK } from '../data/cardAssets';
import type { Preset } from '../data/cardPresets';
import type { DragRotationHandle } from '../hooks/useDragRotation';
import type { IntensitySettings } from './ControlsPanel';
import { CARD_DEPTH, type CardSize } from '../data/cardSize';

import { CardMotion } from '../utils/cardMotion';
import { useDisplayMotion } from './DisplayMotion';

type Card3DProps = {
  onReady?: () => void;
  flipped: boolean;
  onRequestFlip: () => void;
  drag: DragRotationHandle;
  preset: Preset;
  intensity: IntensitySettings;
  frontUrl: string | THREE.CanvasTexture;
  backUrl: string;
  backWidthScale?: number;
  cardSize: CardSize;
  cornerRadius: number;
  wallpaperIdleMotion?: boolean;
};

export default function Card3D({
  onReady,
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
  wallpaperIdleMotion,
}: Card3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [motion] = useState(() => new CardMotion(flipped));
  const settings = useDisplayMotion();
  const playback = wallpaperIdleMotion === undefined ? settings :
    { ...settings, float: wallpaperIdleMotion, spin: false, speed: 1, amount: 1 };
  const [bounds] = useState(() => ({
    clip: new THREE.Matrix4(),
    frustum: new THREE.Frustum(),
  }));
  const [hit] = useState(() => ({
    ray: new THREE.Raycaster(),
    plane: new THREE.Plane(new THREE.Vector3(0, 0, 1)),
    point: new THREE.Vector3(),
  }));

  const maskUrl = preset.uniforms.coating?.mask ?? COMMON_CARD.foilMask;
  const [back, foilMask, loadedFront] = useTexture(
    typeof frontUrl === 'string' ? [backUrl, maskUrl, frontUrl] : [backUrl, maskUrl],
  );
  const front = typeof frontUrl === 'string' ? loadedFront : frontUrl;
  useEffect(() => {
    if (!onReady) return;
    const frame = requestAnimationFrame(onReady);
    return () => cancelAnimationFrame(frame);
  }, [onReady, front, back]);

  useFrame((state, dt) => {
    const group = groupRef.current;
    if (!group) return;

    let active = drag.isDragging.current;
    let pitch = drag.targetX.current;
    let yaw = drag.targetY.current;
    if (drag.isHovering.current) {
      // Project onto the resting card so a tilting edge cannot toggle hover.
      hit.ray.setFromCamera(drag.pointer, state.camera);
      if (hit.ray.ray.intersectPlane(hit.plane, hit.point)) {
        const x = hit.point.x * 2 / cardSize.width;
        const y = hit.point.y * 2 / cardSize.height;
        active = Math.abs(x) <= 1 && Math.abs(y) <= 1;
        pitch = -y * .29;
        yaw = x * .39;
      }
    }
    motion.step(dt, flipped, active, pitch, yaw, drag.isHovering.current, playback);
    motion.apply(group, cardSize.height);

    // Test the rotated card against the canvas in local space. Only shrink
    // when a corner would cross an edge, keeping the pivot fixed.
    group.scale.setScalar(1);
    group.updateMatrix();
    bounds.clip.multiplyMatrices(state.camera.projectionMatrix, state.camera.matrixWorldInverse)
      .multiply(group.matrix);
    bounds.frustum.setFromProjectionMatrix(bounds.clip);
    let scale = 1;
    for (const plane of bounds.frustum.planes) {
      const n = plane.normal;
      const extent = (Math.abs(n.x) * cardSize.width + Math.abs(n.y) * cardSize.height
        + Math.abs(n.z) * CARD_DEPTH) / 2;
      scale = Math.min(scale, (plane.constant - 0.012) / extent);
    }
    group.scale.setScalar(scale);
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
        stretchBack={backUrl === DEFAULT_CARD_BACK}
        backWidthScale={backWidthScale}
        cardSize={cardSize}
        cornerRadius={cornerRadius}
        customFront={typeof frontUrl !== 'string' || frontUrl.startsWith('data:')}
        customBack={backUrl.startsWith('data:')}
        foilMask={foilMask}
        uniforms={preset.uniforms}
        exposure={intensity.exposure}
        foilScale={intensity.foilScale}
        speedScale={intensity.speedScale}
        sparkles={preset.sparkles}
      />
    </group>
  );
}
