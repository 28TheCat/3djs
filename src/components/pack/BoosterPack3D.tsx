import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import {
  buildPackBodyGeometry,
  buildPackTopStripGeometry,
  PACK_W,
  PACK_H,
  PACK_STRIP_FRACTION,
  PACK_TEX_U0,
  PACK_TEX_U1,
  PACK_TEX_V0,
  PACK_TEX_V1,
} from '../../utils/roundedPackGeometry';
import { packVertexShader } from '../../shaders/packVertex';
import { packFragmentShader } from '../../shaders/packFragment';
import { packAssets } from '../../data/packAssets';
import type { RefObject } from 'react';
import type { DragRotationHandle } from '../../hooks/useDragRotation';
import type { PackOpeningState } from '../../hooks/usePackOpeningState';

const DRAG_LERP_RATE = 10;
const REST_LERP_RATE = 3.6;
const TARGET_DECAY_RATE = 2.0;

const IDLE_AMPLITUDE_X = 0.03;
const IDLE_AMPLITUDE_Y = 0.05;
const IDLE_SPEED_X = 0.55;
const IDLE_SPEED_Y = 0.42;

const BASE_BOW = 0.05;

type BoosterPack3DProps = {
  drag: DragRotationHandle;
  state: PackOpeningState;
  /**
   * Live rip-gesture progress, 0..1 (only meaningful before the rip lands).
   * Passed as a ref so dragging never re-renders the React tree -- the value
   * is sampled inside the frame loop instead.
   */
  ripProgressRef: RefObject<number>;
  /** Effects intensity multiplier for the gloss/shine. */
  shine?: number;
};

function createPackMaterial(
  tex: THREE.Texture,
  transparent: boolean,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: packVertexShader,
    fragmentShader: packFragmentShader,
    uniforms: {
      uFrontTex: { value: tex },
      uBackTex: { value: tex },
      uTime: { value: 0 },
      uShine: { value: 1 },
      uRip: { value: 0 },
      uStripFraction: { value: 1 - PACK_STRIP_FRACTION },
      uBow: { value: BASE_BOW },
      uW: { value: PACK_W },
      uH: { value: PACK_H },
      uCrop: {
        value: new THREE.Vector4(
          PACK_TEX_U0,
          PACK_TEX_V0,
          PACK_TEX_U1,
          PACK_TEX_V1,
        ),
      },
      uEdgeColor: { value: new THREE.Color('#10142b') },
      uAlpha: { value: 1 },
    },
    // Body is an opaque alpha-cutout; the strip blends so it can fade on tear.
    transparent,
    alphaTest: transparent ? 0 : 0.5,
  });
}

export default function BoosterPack3D({
  drag,
  state,
  ripProgressRef,
  shine = 1,
}: BoosterPack3DProps) {
  const tex = useTexture(packAssets.front);

  const tiltRef = useRef<THREE.Group>(null);
  const stripRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);

  const currentX = useRef(0);
  const currentY = useRef(0);
  const stripPhase = useRef(0); // 0 = sealed, 1 = torn away
  const bodyPhase = useRef(0); // 0 = closed, 1 = opened/receded

  useEffect(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.needsUpdate = true;
  }, [tex]);

  const bodyGeometry = useMemo(() => buildPackBodyGeometry(), []);
  const stripGeometry = useMemo(() => buildPackTopStripGeometry(), []);
  const bodyMaterial = useMemo(() => createPackMaterial(tex, false), [tex]);
  const stripMaterial = useMemo(() => createPackMaterial(tex, true), [tex]);

  useEffect(
    () => () => {
      bodyGeometry.dispose();
      stripGeometry.dispose();
      bodyMaterial.dispose();
      stripMaterial.dispose();
    },
    [bodyGeometry, stripGeometry, bodyMaterial, stripMaterial],
  );

  useFrame((threeState, dt) => {
    const t = threeState.clock.elapsedTime;
    const tilt = tiltRef.current;
    if (!tilt) return;

    const ripped = state !== 'idle' && state !== 'draggingRip';
    const dragging = drag.isDragging.current;
    const ripProgress = ripProgressRef.current ?? 0;

    // ---- Tilt (reduced once the pack has been opened) ----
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
    const tiltScale = ripped ? 0.35 : 1;
    currentX.current = THREE.MathUtils.lerp(
      currentX.current,
      drag.targetX.current * tiltScale,
      k,
    );
    currentY.current = THREE.MathUtils.lerp(
      currentY.current,
      drag.targetY.current * tiltScale,
      k,
    );
    tilt.rotation.x = currentX.current;
    tilt.rotation.y = currentY.current;

    // ---- Effective rip value for the shader ----
    const effRip = ripped ? 1 : ripProgress;

    // Small "shudder" while dragging the rip near completion.
    let shudder = 0;
    if (state === 'draggingRip' && ripProgress > 0.15) {
      shudder = Math.sin(t * 60) * 0.01 * ripProgress;
    }

    // ---- Strip detach + body open phases ----
    const stripTarget = ripped ? 1 : 0;
    const bodyTarget =
      state === 'opening' ||
      state === 'revealingCards' ||
      state === 'complete'
        ? 1
        : 0;
    stripPhase.current = THREE.MathUtils.lerp(
      stripPhase.current,
      stripTarget,
      1 - Math.exp(-dt * 6),
    );
    bodyPhase.current = THREE.MathUtils.lerp(
      bodyPhase.current,
      bodyTarget,
      1 - Math.exp(-dt * 5),
    );

    const sp = stripPhase.current;
    const strip = stripRef.current;
    if (strip) {
      strip.position.y = sp * 0.95 + (state === 'draggingRip' ? ripProgress * 0.04 : 0);
      strip.position.z = sp * 0.35;
      strip.position.x = sp * 0.12;
      strip.rotation.x = -sp * 1.1;
      strip.rotation.z = sp * 0.6;
      strip.scale.setScalar(1 - sp * 0.15);
    }

    const bp = bodyPhase.current;
    const body = bodyRef.current;
    if (body) {
      body.position.y = -bp * 0.14 + shudder;
      body.position.z = -bp * 0.1;
      body.scale.set(1 + bp * 0.02, 1 - bp * 0.04, 1);
    }

    // ---- Uniform updates ----
    for (const mat of [bodyMaterial, stripMaterial]) {
      mat.uniforms.uTime.value = t;
      mat.uniforms.uShine.value = shine;
      mat.uniforms.uRip.value = effRip;
      mat.uniforms.uBow.value =
        BASE_BOW + Math.sin(t * 0.8) * 0.008 + shudder * 0.5;
    }
    stripMaterial.uniforms.uAlpha.value = 1 - THREE.MathUtils.clamp(sp * 1.2 - 0.2, 0, 1);
  });

  return (
    <group ref={tiltRef}>
      <group ref={bodyRef}>
        <mesh
          geometry={bodyGeometry}
          material={bodyMaterial}
          castShadow
          receiveShadow
        />
      </group>
      <group ref={stripRef}>
        <mesh
          geometry={stripGeometry}
          material={stripMaterial}
          castShadow
        />
      </group>
    </group>
  );
}
