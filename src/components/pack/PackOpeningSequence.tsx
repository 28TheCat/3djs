import { type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import BoosterPack3D from './BoosterPack3D';
import RevealedCardStack from './RevealedCardStack';
import type { DragRotationHandle } from '../../hooks/useDragRotation';
import type { PackOpeningState } from '../../hooks/usePackOpeningState';

const BASE_CAM_Z = 4.0;

type PackOpeningSequenceProps = {
  state: PackOpeningState;
  revealedCount: number;
  drag: DragRotationHandle;
  ripProgressRef: RefObject<number>;
  shine: number;
  /** 0..~1.2 camera punch-in amount while a card is on display. */
  punch: number;
};

/** Eases the camera slightly forward (and up) while a card is revealed. */
function CameraRig({ punch }: { punch: number }) {
  useFrame((rstate, dt) => {
    const cam = rstate.camera;
    const k = 1 - Math.exp(-dt * 3.2);
    cam.position.z = THREE.MathUtils.lerp(cam.position.z, BASE_CAM_Z - punch * 0.5, k);
    cam.position.y = THREE.MathUtils.lerp(cam.position.y, punch * 0.05, k);
    cam.lookAt(0, 0, 0);
  });
  return null;
}

/**
 * In-canvas orchestration of the pack-opening scene: the booster pack and the
 * revealed card stack, driven by the shared state machine. (DOM overlays and
 * the canvas host live in PackOpeningView.)
 */
export default function PackOpeningSequence({
  state,
  revealedCount,
  drag,
  ripProgressRef,
  shine,
  punch,
}: PackOpeningSequenceProps) {
  return (
    <group>
      <CameraRig punch={punch} />
      <BoosterPack3D
        drag={drag}
        state={state}
        ripProgressRef={ripProgressRef}
        shine={shine}
      />
      <RevealedCardStack state={state} revealedCount={revealedCount} />
    </group>
  );
}
