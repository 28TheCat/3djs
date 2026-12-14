import type { Lighting } from '../data/lighting';
import { useLighting } from './Lighting';
import { GifMesh } from './CardGif';
import { useContext, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { buildCardGeometry } from '../utils/roundedCardGeometry';
import { extrudeCard } from '../utils/cardSilhouette';
import { cardVertexShader } from '../shaders/cardVertex';
import { cardFragmentShader } from '../shaders/cardFragment';
import type { PresetUniforms } from '../data/cardPresets';
import { CARD_W, CARD_H, CARD_DEPTH, CARD_RADIUS, getCoverUvScale, type CardSize } from '../data/cardSize';

export type CardMeshProps = Lighting & {
  frontTex: THREE.Texture;
  backTex: THREE.Texture;
  backWidthScale?: number;
  stretchBack?: boolean;
  foilMask: THREE.Texture;
  uniforms: PresetUniforms;
  cardSize?: CardSize;
  cornerRadius?: number;
  customFront?: boolean;
  customBack?: boolean;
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
  backWidthScale = 1,
  stretchBack = false,
  foilMask,
  uniforms,
  cardSize,
  cornerRadius = CARD_RADIUS,
  customFront = false,
  customBack = false,
  foilScale = 1,
  speedScale = 1,
  exposure = 0,
  sparkles = false,
}: CardMeshProps) {
  const gifMesh = useContext(GifMesh);
  const sparkleStrength = useRef(0);
  const width = cardSize?.width ?? CARD_W;
  const height = cardSize?.height ?? CARD_H;

  useLayoutEffect(() => {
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

  const outline = cardSize?.outline;
  const depth = cardSize?.depth ? width * cardSize.depth : CARD_DEPTH;
  const geometry = useMemo(
    () => outline ? extrudeCard(outline, width, height, depth) : buildCardGeometry({
        width,
        height,
        depth,
        cornerRadius: Math.min(width, height) * cornerRadius,
        cornerSegments: 12,
      }),
    [width, height, depth, cornerRadius, outline],
  );

  useEffect(() => () => geometry.dispose(), [geometry]);

  const { rig } = useLighting();
  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: cardVertexShader,
      fragmentShader: cardFragmentShader,
      uniforms: {
        uFrontTex: { value: frontTex },
        uBackTex: { value: backTex },
        uBackUvScale: { value: new THREE.Vector2(1, 1) },
        uCustomFaces: { value: new THREE.Vector2() },
        uFoilMask: { value: foilMask },
        uCoating: { value: new THREE.Vector4(-1, 0, -1, 0) },
        uTime: { value: 0 },
        uRig: { value: 0 },
        uKey: { value: new THREE.Vector3() },
        uExposure: { value: 0 },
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

  useLayoutEffect(() => {
    material.uniforms.uRig.value = rig.id;
    material.uniforms.uKey.value.fromArray(rig.direction);
  }, [material, rig]);

  useEffect(() => () => material.dispose(), [material]);

  useLayoutEffect(() => {
    material.uniforms.uFrontTex.value = frontTex;
    material.uniforms.uBackTex.value = backTex;
    material.uniforms.uCustomFaces.value.set(Number(customFront), Number(customBack));
    const backImage = backTex.image;
    const backAspect = backImage instanceof HTMLImageElement
      ? backImage.naturalWidth / backImage.naturalHeight
      : width / height;
    const [u, v] = stretchBack ? [1, 1] : getCoverUvScale(width / height, backAspect * backWidthScale);
    // On a shaped back, extend the plain margin onto the projecting parts, clear of the gold trim.
    material.uniforms.uBackUvScale.value.set(u * backWidthScale, outline ? 0.92 : v);
    material.uniforms.uFoilMask.value = foilMask;
    material.uniforms.uCoating.value.fromArray(uniforms.coating?.values ?? [-1, 0, -1, 0]);
    material.uniforms.uEdgeColor.value.set(cardSize?.edge ?? '#0d1736');
    material.uniforms.uExposure.value = exposure;
    material.uniforms.uMode.value = uniforms.mode;
    material.uniforms.uHoloStrength.value = uniforms.holoStrength * foilScale;
    material.uniforms.uShimmerSpeed.value = uniforms.shimmerSpeed * speedScale;
    material.uniforms.uRainbowScale.value = uniforms.rainbowScale;
    material.uniforms.uGlintStrength.value = uniforms.glintStrength * foilScale;
    material.needsUpdate = true;
  }, [material, frontTex, backTex, foilMask, uniforms, foilScale, speedScale, exposure, width, height, customFront, customBack, stretchBack, backWidthScale, outline, cardSize?.edge]);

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
      <mesh ref={gifMesh} geometry={geometry} material={material} castShadow receiveShadow />
      {sparkles && (
        <Sparkles
          count={56}
          scale={[width * 1.3, height * 1.27, 0.4]}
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
