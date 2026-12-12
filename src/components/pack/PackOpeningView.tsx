import { Suspense, useCallback, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Sparkles } from '@react-three/drei';
import PackOpeningSequence from './PackOpeningSequence';
import RipInteractionZone from './RipInteractionZone';
import PackDebugControls from './PackDebugControls';
import SceneLoader from '../SceneLoader';
import { useDragRotation } from '../../hooks/useDragRotation';
import { usePackOpeningState } from '../../hooks/usePackOpeningState';
import { demoPackContents } from '../../data/packContents';
import { rarityRevealPresets } from '../../data/rarityRevealPresets';
import { playSfx } from '../../audio/sfx';

/**
 * Pack Opening mode. Owns its own scene host + drag hook + R3F canvas (mirrors
 * <CardViewer>), the pack-opening state machine, and the live rip progress.
 */
export default function PackOpeningView() {
  const sceneHostRef = useRef<HTMLDivElement | null>(null);
  const drag = useDragRotation({ hostRef: sceneHostRef, maxX: 0.5, maxY: 0.6 });
  const pack = usePackOpeningState();
  const ripProgressRef = useRef(0);
  const [effectsHigh, setEffectsHigh] = useState(true);

  const ripEnabled = pack.state === 'idle' || pack.state === 'draggingRip';
  const shine = effectsHigh ? 1 : 0.55;

  const handleRipComplete = useCallback(() => {
    ripProgressRef.current = 1;
    pack.completeRip();
  }, [pack]);

  const handleRipCancel = useCallback(() => {
    ripProgressRef.current = 0;
    pack.cancelRip();
  }, [pack]);

  const canReveal =
    pack.state === 'revealingCards' && pack.revealedCount < pack.totalCards;

  // Screen dim/vignette focuses the hero card; strength is rarity-driven.
  const activeCard = demoPackContents[pack.revealedCount - 1];
  const showingCard =
    pack.state === 'revealingCards' || pack.state === 'complete';
  const dim =
    showingCard && activeCard
      ? rarityRevealPresets[activeCard.rarity].screenDim
      : 0;
  const punch = showingCard ? 0.35 + dim * 0.8 : 0;

  const handleRevealTap = useCallback(() => {
    if (pack.state !== 'revealingCards') return;
    const next = demoPackContents[pack.revealedCount];
    if (next) playSfx(rarityRevealPresets[next.rarity].sfx);
    pack.revealNext();
  }, [pack]);

  return (
    <div className="studio-layout">
      <div className="scene-host studio-stage" style={{ touchAction: 'none' }} ref={sceneHostRef}>
        <div
          className="pack-dim"
          style={{ opacity: dim }}
          aria-hidden="true"
        />
        <Canvas
          shadows
          dpr={[1, 2]}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
          }}
          camera={{ position: [0, 0, 4.0], fov: 32, near: 0.1, far: 50 }}
        >
          <ambientLight intensity={0.38} />
          <directionalLight
            position={[2.8, 3.4, 4]}
            intensity={1.1}
            color="#ffffff"
            castShadow
          />
          <directionalLight
            position={[-3, 1.5, -2]}
            intensity={0.5}
            color="#9bb6ff"
          />

          <Sparkles
            count={28}
            scale={[3.4, 3.8, 0.5]}
            size={2.6}
            speed={0.16}
            opacity={0.22}
            color="#bcd1ff"
            position={[0, 0, -0.7]}
          />

          <Suspense fallback={null}>
            <Environment preset="studio" environmentIntensity={0.5} />
            <PackOpeningSequence
              state={pack.state}
              revealedCount={pack.revealedCount}
              drag={drag}
              ripProgressRef={ripProgressRef}
              shine={shine}
              punch={punch}
            />
          </Suspense>

          <ContactShadows
            position={[0, -1.05, 0]}
            opacity={0.5}
            scale={4.2}
            blur={2.8}
            far={1.8}
            resolution={1024}
            color="#000000"
          />
        </Canvas>

        <RipInteractionZone
          enabled={ripEnabled}
          ripProgressRef={ripProgressRef}
          onRipStart={pack.beginRipDrag}
          onRipComplete={handleRipComplete}
          onRipCancel={handleRipCancel}
        />

        {canReveal && (
          <button
            type="button"
            className="pack-reveal-tap"
            onClick={handleRevealTap}
          >
            <span className="pack-reveal-tap__hint">
              点击翻开{pack.revealedCount === pack.totalCards - 1 ? '最后一张卡' : ''}
            </span>
          </button>
        )}

        {pack.state === 'complete' && (
          <div className="pack-complete">
            <button
              type="button"
              className="pack-complete__cta"
              onClick={pack.reset}
            >
              再开一包
            </button>
          </div>
        )}

        <SceneLoader />
      </div>

      <PackDebugControls
        pack={pack}
        effectsHigh={effectsHigh}
        onToggleEffects={() => setEffectsHigh((v) => !v)}
      />
    </div>
  );
}
