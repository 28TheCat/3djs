import { type RefObject, useEffect, useRef } from 'react';
import * as THREE from 'three';

export type DragRotationOptions = {
  /** DOM element to listen on (typically the scene host div around the canvas). */
  hostRef: RefObject<HTMLElement | null>;
  /** Tilt toward the mouse position without requiring a drag. */
  mouseHover?: boolean;
  onTouchTap?: () => void;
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
  isHovering: { current: boolean };
  pointer: THREE.Vector2;
};

/**
 * Tracks drag and optional mouse hover over the scene host. The consumer
 * interpolates the mesh rotation toward these targets each frame.
 */
export function useDragRotation({
  hostRef,
  mouseHover = false,
  onTouchTap,
  sensitivity = 0.0055,
  maxX = 0.55,
  maxY = 0.7,
}: DragRotationOptions): DragRotationHandle {
  const targetX = useRef(0);
  const targetY = useRef(0);
  const isDragging = useRef(false);
  const isHovering = useRef(false);
  const pointer = useRef(new THREE.Vector2());

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let activePointerId: number | null = null;
    let startClientX = 0;
    let startClientY = 0;
    let tapCandidate = false;
    let pressedAt = 0;
    const tapSlop = 10; // CSS pixels of fingertip jitter
    let baseX = 0;
    let baseY = 0;

    const handleDown = (e: PointerEvent) => {
      if (activePointerId !== null) {
        tapCandidate = false;
        return;
      }
      if (!e.isPrimary || e.button !== 0 || (mouseHover && e.pointerType === 'mouse')) return;
      if (e.target instanceof Element && e.target.closest('button')) return;
      tapCandidate = !!onTouchTap && e.pointerType === 'touch';
      pressedAt = e.timeStamp;
      activePointerId = e.pointerId;
      isHovering.current = false;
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
      if (mouseHover && e.pointerType === 'mouse' && activePointerId === null) {
        const rect = host.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        pointer.current.set(x, -y);
        isHovering.current = true;
        return;
      }
      if (!isDragging.current || e.pointerId !== activePointerId) return;
      const dx = e.clientX - startClientX;
      const dy = e.clientY - startClientY;
      if (tapCandidate) {
        if (Math.hypot(dx, dy) <= tapSlop) return;
        tapCandidate = false;
      }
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
      const tapped = tapCandidate && e.type === 'pointerup' && e.timeStamp - pressedAt <= 350 &&
        Math.hypot(e.clientX - startClientX, e.clientY - startClientY) <= tapSlop;
      tapCandidate = false;
      isDragging.current = false;
      activePointerId = null;
      try {
        host.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      host.style.cursor = mouseHover ? '' : 'grab';
      if (tapped) onTouchTap?.();
    };

    const handleLeave = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') isHovering.current = false;
    };

    host.style.cursor = mouseHover ? '' : 'grab';
    const blur = () => { isHovering.current = false; };
    window.addEventListener('blur', blur);
    host.addEventListener('pointerdown', handleDown);
    host.addEventListener('pointermove', handleMove);
    host.addEventListener('pointerleave', handleLeave);
    host.addEventListener('pointercancel', handleLeave);
    host.addEventListener('pointerup', handleUp);
    host.addEventListener('pointercancel', handleUp);
    host.addEventListener('lostpointercapture', handleUp);

    return () => {
      window.removeEventListener('blur', blur);
      host.removeEventListener('pointerdown', handleDown);
      host.removeEventListener('pointermove', handleMove);
      host.removeEventListener('pointerleave', handleLeave);
      host.removeEventListener('pointercancel', handleLeave);
      host.removeEventListener('pointerup', handleUp);
      host.removeEventListener('pointercancel', handleUp);
      host.removeEventListener('lostpointercapture', handleUp);
      isDragging.current = false;
      host.style.cursor = '';
      isHovering.current = false;
    };
  }, [hostRef, mouseHover, onTouchTap, sensitivity, maxX, maxY]);

  return { targetX, targetY, isDragging, isHovering, pointer: pointer.current };
}
