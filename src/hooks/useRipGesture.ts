import { type RefObject, useEffect, useRef, useState } from 'react';

export type UseRipGestureOptions = {
  /** Element that captures the rip drag (the crimp overlay strip). */
  zoneRef: RefObject<HTMLElement | null>;
  /** When false, the zone ignores pointers (e.g. once the pack is ripped). */
  enabled?: boolean;
  /** Progress (0..1) at which the rip "lands". */
  threshold?: number;
  /** Horizontal pixels of travel that equal full (1.0) progress. */
  ripDistancePx?: number;
  onStart?: () => void;
  onComplete?: () => void;
  onCancel?: () => void;
  /** Fired on every progress change (use for ref-based 3D wiring). */
  onProgress?: (progress: number) => void;
};

export type RipGestureHandle = {
  /** 0..1, for DOM visual feedback. */
  progress: number;
  /** True while a rip drag is in flight. */
  active: boolean;
};

/**
 * Horizontal drag-to-rip gesture, scoped to a single overlay element. Tracks
 * absolute horizontal travel from the press point and reports progress; once
 * progress crosses the threshold it fires `onComplete` once and ends the drag.
 * Releasing early cancels. The handler `stopPropagation`s so it cleanly wins
 * priority over the underlying pack-tilt drag.
 */
export function useRipGesture({
  zoneRef,
  enabled = true,
  threshold = 0.7,
  ripDistancePx = 200,
  onStart,
  onComplete,
  onCancel,
  onProgress,
}: UseRipGestureOptions): RipGestureHandle {
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState(false);

  // Keep latest callbacks in refs so we don't rebind listeners every render.
  const cbs = useRef({ onStart, onComplete, onCancel, onProgress });
  cbs.current = { onStart, onComplete, onCancel, onProgress };

  useEffect(() => {
    const zone = zoneRef.current;
    if (!zone || !enabled) return;

    let pointerId: number | null = null;
    let startX = 0;
    let completed = false;

    const emit = (p: number) => {
      setProgress(p);
      cbs.current.onProgress?.(p);
    };

    const release = (e: PointerEvent) => {
      try {
        zone.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      pointerId = null;
    };

    const handleDown = (e: PointerEvent) => {
      if (!e.isPrimary || pointerId !== null || e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      pointerId = e.pointerId;
      completed = false;
      startX = e.clientX;
      setActive(true);
      emit(0.0001);
      try {
        zone.setPointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      cbs.current.onStart?.();
    };

    const handleMove = (e: PointerEvent) => {
      if (pointerId === null || e.pointerId !== pointerId || completed) return;
      e.preventDefault();
      e.stopPropagation();
      const dx = Math.abs(e.clientX - startX);
      const p = Math.min(dx / ripDistancePx, 1);
      emit(p);
      if (p >= threshold) {
        completed = true;
        setActive(false);
        emit(1);
        cbs.current.onComplete?.();
        release(e);
      }
    };

    const handleUp = (e: PointerEvent) => {
      if (pointerId === null || e.pointerId !== pointerId) return;
      e.stopPropagation();
      const wasCompleted = completed;
      release(e);
      if (!wasCompleted) {
        setActive(false);
        emit(0);
        cbs.current.onCancel?.();
      }
    };

    zone.addEventListener('pointerdown', handleDown);
    zone.addEventListener('pointermove', handleMove);
    zone.addEventListener('pointerup', handleUp);
    zone.addEventListener('pointercancel', handleUp);
    zone.addEventListener('lostpointercapture', handleUp);

    return () => {
      zone.removeEventListener('pointerdown', handleDown);
      zone.removeEventListener('pointermove', handleMove);
      zone.removeEventListener('pointerup', handleUp);
      zone.removeEventListener('pointercancel', handleUp);
      zone.removeEventListener('lostpointercapture', handleUp);
    };
  }, [zoneRef, enabled, threshold, ripDistancePx]);

  return { progress, active };
}
