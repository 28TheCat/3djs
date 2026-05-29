import { type RefObject, useRef } from 'react';
import { useRipGesture } from '../../hooks/useRipGesture';
import { playSfx } from '../../audio/sfx';

type RipInteractionZoneProps = {
  enabled: boolean;
  /** Shared mutable progress value sampled by the 3D pack each frame. */
  ripProgressRef: RefObject<number>;
  onRipStart: () => void;
  onRipComplete: () => void;
  onRipCancel: () => void;
};

/**
 * DOM overlay sitting over the pack's top crimp. It owns the rip gesture and
 * draws the live tear-progress feedback (fill, travelling foil glint, hint).
 * Because it captures pointer events and stops propagation, it takes priority
 * over the pack-tilt drag underneath.
 */
export default function RipInteractionZone({
  enabled,
  ripProgressRef,
  onRipStart,
  onRipComplete,
  onRipCancel,
}: RipInteractionZoneProps) {
  const zoneRef = useRef<HTMLDivElement>(null);

  const { progress, active } = useRipGesture({
    zoneRef,
    enabled,
    threshold: 0.7,
    ripDistancePx: 200,
    onStart: () => {
      playSfx('pack_rip_start');
      onRipStart();
    },
    onComplete: () => {
      ripProgressRef.current = 1;
      onRipComplete();
    },
    onCancel: () => {
      ripProgressRef.current = 0;
      onRipCancel();
    },
    onProgress: (p) => {
      ripProgressRef.current = p;
    },
  });

  const pct = Math.round(progress * 100);

  return (
    <div
      ref={zoneRef}
      className={`rip-zone${active ? ' rip-zone--active' : ''}`}
      role="slider"
      aria-label="Drag across to rip the pack open"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      aria-hidden={!enabled}
      style={{ pointerEvents: enabled ? 'auto' : 'none', opacity: enabled ? 1 : 0 }}
    >
      <div className="rip-zone__track">
        <div
          className="rip-zone__fill"
          style={{ width: `${pct}%` }}
        />
        <div
          className="rip-zone__glint"
          style={{ left: `${pct}%`, opacity: active ? 1 : 0 }}
        />
      </div>
      <div
        className="rip-zone__hint"
        style={{ opacity: enabled && progress < 0.04 ? 1 : 0 }}
      >
        Swipe across to rip
      </div>
    </div>
  );
}
