import { type RefObject, useEffect, useRef } from 'react';
import * as THREE from 'three';

export type DragRotationOptions = {
  /** DOM element to listen on (typically the scene host div around the canvas). */
  hostRef: RefObject<HTMLElement | null>;
  /** Radians of rotation per pixel of pointer travel. */
  sensitivity?: number;
  /** Pitch (X) clamp in radians. */
  maxX?: number;
  /** Yaw (Y) clamp in radians. */
  maxY?: number;
};

export type DragRotationHandle = {
  /** Current input target for pitch (X axis). Updated on pointer move. */
  targetX: { current: number };
  /** Current input target for yaw (Y axis). Updated on pointer move. */
  targetY: { current: number };
  /** True while a pointer is captured and dragging. */
  isDragging: { current: boolean };
};

/**
 * Pointer-driven drag rotation source. Runs on the host DOM element so the
 * card can be grabbed anywhere over the scene. Writes targets only -- the
 * consumer (Card3D) is responsible for lerping its mesh rotation toward
 * these targets per frame so the motion feels weighted, not snappy.
 */
export function useDragRotation({
  hostRef,
  sensitivity = 0.0055,
  maxX = 0.55,
  maxY = 0.7,
}: DragRotationOptions): DragRotationHandle {
  const targetX = useRef(0);
  const targetY = useRef(0);
  const isDragging = useRef(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let activePointerId: number | null = null;
    let startClientX = 0;
    let startClientY = 0;
    let baseX = 0;
    let baseY = 0;

    const handleDown = (e: PointerEvent) => {
      // Ignore secondary mouse buttons / pen eraser
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      activePointerId = e.pointerId;
      isDragging.current = true;
      try {
        host.setPointerCapture(e.pointerId);
      } catch {
        /* capture not supported -> fall back to global listeners below */
      }
      startClientX = e.clientX;
      startClientY = e.clientY;
      baseX = targetX.current;
      baseY = targetY.current;
      host.style.cursor = 'grabbing';
    };

    const handleMove = (e: PointerEvent) => {
      if (!isDragging.current || e.pointerId !== activePointerId) return;
      const dx = e.clientX - startClientX;
      const dy = e.clientY - startClientY;
      // Drag DOWN tilts the top of the card AWAY from the camera (positive X rotation).
      targetX.current = THREE.MathUtils.clamp(
        baseX + dy * sensitivity,
        -maxX,
        maxX,
      );
      // Drag RIGHT turns the right edge AWAY from the camera (positive Y rotation).
      targetY.current = THREE.MathUtils.clamp(
        baseY + dx * sensitivity,
        -maxY,
        maxY,
      );
    };

    const handleUp = (e: PointerEvent) => {
      if (e.pointerId !== activePointerId) return;
      isDragging.current = false;
      activePointerId = null;
      try {
        host.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      host.style.cursor = 'grab';
    };

    host.style.cursor = 'grab';
    host.addEventListener('pointerdown', handleDown);
    host.addEventListener('pointermove', handleMove);
    host.addEventListener('pointerup', handleUp);
    host.addEventListener('pointercancel', handleUp);

    return () => {
      host.removeEventListener('pointerdown', handleDown);
      host.removeEventListener('pointermove', handleMove);
      host.removeEventListener('pointerup', handleUp);
      host.removeEventListener('pointercancel', handleUp);
      host.style.cursor = '';
    };
  }, [hostRef, sensitivity, maxX, maxY]);

  return { targetX, targetY, isDragging };
}
