import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { buildCardGeometry } from '../utils/roundedCardGeometry';
import { cardVertexShader } from '../shaders/cardVertex';
import { cardFragmentShader } from '../shaders/cardFragment';
import type { PresetUniforms } from '../data/cardPresets';

export const CARD_W = 1.0;
export const CARD_H = 1.5;
export const CARD_DEPTH = 0.03;
export const CARD_RADIUS = 0.07;

export type CardMeshProps = {
  frontTex: THREE.Texture;
  backTex: THREE.Texture;
  foilMask: THREE.Texture;
  uniforms: PresetUniforms;
  /** Scales foil/glint/sparkle strength (defaults to 1). */
  foilScale?: number;
  /** Scales shimmer speed (defaults to 1). */
  speedScale?: number;
  /** Render drei <Sparkles> in front of the card. */
  sparkles?: boolean;
};

/**
 * Presentational card mesh: owns the rounded geometry, the holo ShaderMaterial,
 * uniform wiring, and the per-frame time/sparkle animation. It is intentionally
 * transform-agnostic -- the parent group controls rotation/position so the same
 * mesh serves both the interactive card preview (Card3D) and the pack reveal
 * (RevealedCardStack).
 */
export default function CardMesh({
  frontTex,
  backTex,
  foilMask,
  uniforms,
  foilScale = 1,
  speedScale = 1,
  sparkles = false,
}: CardMeshProps) {
  const sparkleStrength = useRef(0);

  useEffect(() => {
    for (const t of [frontTex, backTex]) {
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
  }, [frontTex, backTex, foilMask]);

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
    return new THREE.ShaderMaterial({
      vertexShader: cardVertexShader,
      fragmentShader: cardFragmentShader,
      uniforms: {
        uFrontTex: { value: frontTex },
        uBackTex: { value: backTex },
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
    // Built once; texture/uniform updates handled in the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => material.dispose(), [material]);

  useEffect(() => {
    material.uniforms.uFrontTex.value = frontTex;
    material.uniforms.uBackTex.value = backTex;
    material.uniforms.uFoilMask.value = foilMask;
    material.uniforms.uMode.value = uniforms.mode;
    material.uniforms.uHoloStrength.value = uniforms.holoStrength * foilScale;
    material.uniforms.uShimmerSpeed.value = uniforms.shimmerSpeed * speedScale;
    material.uniforms.uRainbowScale.value = uniforms.rainbowScale;
    material.uniforms.uGlintStrength.value = uniforms.glintStrength * foilScale;
    material.needsUpdate = true;
  }, [material, frontTex, backTex, foilMask, uniforms, foilScale, speedScale]);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    material.uniforms.uTime.value = t;
    sparkleStrength.current = THREE.MathUtils.lerp(
      sparkleStrength.current,
      sparkles ? 1 : 0,
      1 - Math.exp(-dt * 4),
    );
    material.uniforms.uSparkleStrength.value =
      sparkleStrength.current * 0.85 * foilScale;
  });

  return (
    <>
      <mesh geometry={geometry} material={material} castShadow receiveShadow />
      {sparkles && (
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
    </>
  );
}
