import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { buildCardGeometry } from '../utils/roundedCardGeometry';
import { cardVertexShader } from '../shaders/cardVertex';
import { cardFragmentShader } from '../shaders/cardFragment';
import { ALL_TEXTURE_PATHS, COMMON_CARD } from '../data/cardAssets';
import type { Preset } from '../data/cardPresets';
import type { DragRotationHandle } from '../hooks/useDragRotation';
import type { IntensitySettings } from './ControlsPanel';

const CARD_W = 1.0;
const CARD_H = 1.5;
const CARD_DEPTH = 0.03;
const CARD_RADIUS = 0.07;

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
  const sparkleStrength = useRef(0); // smoothly fades sparkles in/out

  const [commonFront, ultraFront, back, foilMask] = useTexture([
    ...ALL_TEXTURE_PATHS,
  ]);

  useEffect(() => {
    for (const t of [commonFront, ultraFront, back]) {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      t.generateMipmaps = true;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.magFilter = THREE.LinearFilter;
      t.wrapS = THREE.ClampToEdgeWrapping;
      t.wrapT = THREE.ClampToEdgeWrapping;
      t.needsUpdate = true;
    }
    foilMask.colorSpace = THREE.NoColorSpace;
    foilMask.anisotropy = 4;
    foilMask.generateMipmaps = true;
    foilMask.minFilter = THREE.LinearMipmapLinearFilter;
    foilMask.magFilter = THREE.LinearFilter;
    foilMask.wrapS = THREE.ClampToEdgeWrapping;
    foilMask.wrapT = THREE.ClampToEdgeWrapping;
    foilMask.needsUpdate = true;
  }, [commonFront, ultraFront, back, foilMask]);

  const geometry = useMemo(
    () =>
      buildCardGeometry({
        width: CARD_W,
        height: CARD_H,
        depth: CARD_DEPTH,
        cornerRadius: CARD_RADIUS,
        cornerSegments: 12,
      }),
    [],
  );

  useEffect(() => () => geometry.dispose(), [geometry]);

  const material = useMemo(() => {
    const mat = new THREE.ShaderMaterial({
      vertexShader: cardVertexShader,
      fragmentShader: cardFragmentShader,
      uniforms: {
        uFrontTex: { value: commonFront },
        uBackTex: { value: back },
        uFoilMask: { value: foilMask },
        uTime: { value: 0 },
        uMode: { value: 0 },
        uHoloStrength: { value: 0 },
        uShimmerSpeed: { value: 0 },
        uRainbowScale: { value: 0 },
        uGlintStrength: { value: 0 },
        uSparkleStrength: { value: 0 },
        uEdgeColor: { value: new THREE.Color('#0d1736') },
      },
      transparent: false,
    });
    return mat;
    // We deliberately only build the material once. Texture/uniform updates are
    // handled by the effect below to avoid recompiling the shader program.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => material.dispose(), [material]);

  // Wire textures + uniform values to the active preset, scaled by user intensity.
  useEffect(() => {
    const front = preset.card === COMMON_CARD ? commonFront : ultraFront;
    material.uniforms.uFrontTex.value = front;
    material.uniforms.uBackTex.value = back;
    material.uniforms.uFoilMask.value = foilMask;
    material.uniforms.uMode.value = preset.uniforms.mode;
    material.uniforms.uHoloStrength.value =
      preset.uniforms.holoStrength * intensity.foilScale;
    material.uniforms.uShimmerSpeed.value =
      preset.uniforms.shimmerSpeed * intensity.speedScale;
    material.uniforms.uRainbowScale.value = preset.uniforms.rainbowScale;
    material.uniforms.uGlintStrength.value =
      preset.uniforms.glintStrength * intensity.foilScale;
    material.needsUpdate = true;
  }, [preset, intensity, material, commonFront, ultraFront, back, foilMask]);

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

    // Smoothly cross-fade sparkle uniform + drei <Sparkles> visibility.
    const sparkleTarget = preset.sparkles ? 1 : 0;
    sparkleStrength.current = THREE.MathUtils.lerp(
      sparkleStrength.current,
      sparkleTarget,
      1 - Math.exp(-dt * 4),
    );

    material.uniforms.uTime.value = t;
    material.uniforms.uSparkleStrength.value =
      sparkleStrength.current * 0.85 * intensity.foilScale;
  });

  return (
    <group
      ref={groupRef}
      onDoubleClick={(e) => {
        e.stopPropagation();
        onRequestFlip();
      }}
    >
      <mesh geometry={geometry} material={material} castShadow receiveShadow />
      {preset.sparkles && (
        <Sparkles
          count={56}
          scale={[1.3, 1.9, 0.4]}
          size={4.5}
          speed={0.35}
          opacity={0.75}
          color="#ffe8b3"
          position={[0, 0, CARD_DEPTH / 2 + 0.04]}
        />
      )}
    </group>
  );
}
