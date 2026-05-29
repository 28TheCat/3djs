import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import CardMesh from '../CardMesh';
import { PRESETS } from '../../data/cardPresets';
import {
  demoPackContents,
  PACK_CARD_TEXTURE_PATHS,
  type PackCard,
} from '../../data/packContents';
import {
  rarityRevealPresets,
  type ParticleBurst,
} from '../../data/rarityRevealPresets';
import type { PackOpeningState } from '../../hooks/usePackOpeningState';

type RevealedCardStackProps = {
  state: PackOpeningState;
  revealedCount: number;
};

type Pose = {
  pos: [number, number, number];
  rotY: number;
  scale: number;
};

const HIDDEN: Pose = { pos: [0, 0.1, -0.05], rotY: Math.PI, scale: 0.001 };
const scratch = new THREE.Vector3();

const BURST_COUNT: Record<ParticleBurst, number> = {
  none: 0,
  small: 0,
  medium: 44,
  large: 80,
  huge: 120,
};

function targetPose(
  index: number,
  revealed: number,
  state: PackOpeningState,
): Pose {
  const opened =
    state === 'opening' || state === 'revealingCards' || state === 'complete';
  if (!opened) return HIDDEN;

  if (index >= revealed) {
    const k = index - revealed;
    return {
      pos: [k * 0.016, 0.32 + k * 0.028, 0.16 - k * 0.05],
      rotY: Math.PI,
      scale: 0.56,
    };
  }
  if (index === revealed - 1) {
    return { pos: [0, -0.04, 0.62], rotY: 0, scale: 0.85 };
  }
  return { pos: [(index - 1) * 0.6, -0.92, 0.45], rotY: 0, scale: 0.4 };
}

/** White radial gradient used for the additive rarity glow halo. */
function makeRadialTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  );
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.45, 'rgba(255,255,255,0.55)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * The three revealed cards plus their data-driven rarity reveal effects:
 * a glow halo, anticipation hold, screen shake, and a particle burst -- all
 * read from `rarityRevealPresets` so new rarity tiers need no new code.
 */
export default function RevealedCardStack({
  state,
  revealedCount,
}: RevealedCardStackProps) {
  const texList = useTexture([...PACK_CARD_TEXTURE_PATHS]);
  const texByPath = useMemo(() => {
    const map = new Map<string, THREE.Texture>();
    PACK_CARD_TEXTURE_PATHS.forEach((path, i) => map.set(path, texList[i]));
    return map;
  }, [texList]);

  const glowTex = useMemo(() => makeRadialTexture(), []);
  useEffect(() => () => glowTex.dispose(), [glowTex]);

  const rootRef = useRef<THREE.Group>(null);
  const cardRefs = useRef<(THREE.Group | null)[]>([]);
  const glowRefs = useRef<(THREE.Mesh | null)[]>([]);
  const burstRef = useRef<THREE.Group>(null);

  const current = useRef(
    demoPackContents.map(() => ({
      pos: new THREE.Vector3(HIDDEN.pos[0], HIDDEN.pos[1], HIDDEN.pos[2]),
      rotY: Math.PI,
      scale: 0.001,
      glow: 0,
    })),
  );

  const revealT = useRef(0);
  const prevRevealed = useRef(revealedCount);

  useFrame((_, dt) => {
    if (prevRevealed.current !== revealedCount) {
      prevRevealed.current = revealedCount;
      revealT.current = 0;
    }
    revealT.current += dt;
    const rt = revealT.current;

    const activeIndex = revealedCount - 1;
    const activeCard =
      activeIndex >= 0 ? demoPackContents[activeIndex] : null;
    const activeReveal = activeCard
      ? rarityRevealPresets[activeCard.rarity]
      : null;
    const revealed =
      state === 'revealingCards' || state === 'complete';

    const kPos = 1 - Math.exp(-dt * 7);
    const kRot = 1 - Math.exp(-dt * 6);
    const kGlow = 1 - Math.exp(-dt * 5);

    // ---- Screen shake envelope (peaks just after the active card flips) ----
    let shake = 0;
    if (revealed && activeReveal && activeReveal.screenShake > 0) {
      const since = rt - activeReveal.anticipation;
      if (since > 0) shake = activeReveal.screenShake * Math.exp(-since * 5);
    }
    const root = rootRef.current;
    if (root) {
      root.position.x = THREE.MathUtils.lerp(
        root.position.x,
        Math.sin(rt * 72) * shake * 0.06,
        0.6,
      );
      root.position.y = THREE.MathUtils.lerp(
        root.position.y,
        Math.cos(rt * 66) * shake * 0.05,
        0.6,
      );
    }

    for (let i = 0; i < demoPackContents.length; i++) {
      const group = cardRefs.current[i];
      const cur = current.current[i];
      const reveal = rarityRevealPresets[demoPackContents[i].rarity];
      const target = targetPose(i, revealedCount, state);

      // Anticipation: the active card slides in face-down, then flips.
      const isActive = i === activeIndex && revealed;
      if (isActive && rt < reveal.anticipation) target.rotY = Math.PI;

      if (group) {
        scratch.set(target.pos[0], target.pos[1], target.pos[2]);
        cur.pos.lerp(scratch, kPos);
        cur.rotY = THREE.MathUtils.lerp(cur.rotY, target.rotY, kRot);
        cur.scale = THREE.MathUtils.lerp(cur.scale, target.scale, kPos);
        group.position.copy(cur.pos);
        group.rotation.y = cur.rotY;
        group.scale.setScalar(cur.scale);
      }

      // ---- Glow halo (only the active hero card) ----
      const glow = glowRefs.current[i];
      if (glow) {
        const targetGlow = isActive ? reveal.glowIntensity : 0;
        cur.glow = THREE.MathUtils.lerp(cur.glow, targetGlow, kGlow);
        const mat = glow.material as THREE.MeshBasicMaterial;
        mat.opacity = cur.glow * 0.6;
        glow.visible = cur.glow > 0.01;
        glow.position.set(cur.pos.x, cur.pos.y, cur.pos.z - 0.06);
        const gs = cur.scale * (2.6 + cur.glow * 0.6);
        glow.scale.set(gs, gs * 1.25, 1);
      }
    }

    // ---- Particle burst, parked at the active hero ----
    const burst = burstRef.current;
    if (burst) {
      const wantBurst =
        revealed &&
        activeReveal &&
        BURST_COUNT[activeReveal.particleBurst] > 0 &&
        rt > activeReveal.anticipation;
      const target = wantBurst ? 1 : 0;
      const s = THREE.MathUtils.lerp(burst.scale.x, target, 1 - Math.exp(-dt * 6));
      burst.scale.setScalar(s);
      burst.position.set(0, -0.04, 0.62);
      burst.visible = s > 0.02;
    }
  });

  return (
    <group ref={rootRef}>
      {demoPackContents.map((card, i) => {
        const reveal = rarityRevealPresets[card.rarity];
        return (
          <group key={`glow-${card.id}`}>
            <mesh
              ref={(el) => (glowRefs.current[i] = el)}
              visible={false}
              renderOrder={-1}
            >
              <planeGeometry args={[1, 1]} />
              <meshBasicMaterial
                map={glowTex}
                color={reveal.glowColor}
                transparent
                opacity={0}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
                toneMapped={false}
              />
            </mesh>
          </group>
        );
      })}

      {demoPackContents.map((card, i) => (
        <CardInstance
          key={card.id}
          card={card}
          texByPath={texByPath}
          registerRef={(el) => (cardRefs.current[i] = el)}
        />
      ))}

      <group ref={burstRef} visible={false}>
        <Sparkles
          count={BURST_COUNT.large}
          scale={[1.6, 2.2, 0.6]}
          size={5}
          speed={0.5}
          opacity={0.9}
          color="#fff2c2"
        />
      </group>
    </group>
  );
}

type CardInstanceProps = {
  card: PackCard;
  texByPath: Map<string, THREE.Texture>;
  registerRef: (el: THREE.Group | null) => void;
};

function CardInstance({ card, texByPath, registerRef }: CardInstanceProps) {
  const reveal = rarityRevealPresets[card.rarity];
  const preset = PRESETS[reveal.cardPreset];
  const front = texByPath.get(card.front)!;
  const back = texByPath.get(card.back)!;
  const foilMask = texByPath.get(card.foilMask)!;

  return (
    <group ref={registerRef}>
      <CardMesh
        frontTex={front}
        backTex={back}
        foilMask={foilMask}
        uniforms={preset.uniforms}
        sparkles={preset.sparkles}
      />
    </group>
  );
}
