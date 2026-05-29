import { useCallback, useEffect, useRef, useState } from 'react';
import { playSfx } from '../audio/sfx';

export type PackOpeningState =
  | 'idle'
  | 'draggingRip'
  | 'ripped'
  | 'opening'
  | 'revealingCards'
  | 'complete';

export type PackOpeningController = {
  state: PackOpeningState;
  /** How many cards have been revealed so far (0..totalCards). */
  revealedCount: number;
  totalCards: number;
  beginRipDrag: () => void;
  cancelRip: () => void;
  completeRip: () => void;
  revealNext: () => void;
  reset: () => void;
  /** Debug: skip the rip and go straight to revealing cards. */
  autoOpen: () => void;
  /** Debug: jump to the rare (last) card ready to reveal. */
  skipToRare: () => void;
};

const TOTAL_CARDS = 3;

/** Timings (ms) for the scripted rip -> open -> reveal hand-off. */
const RIP_TO_OPEN_MS = 460;
const OPEN_TO_REVEAL_MS = 1150;
const AUTO_OPEN_TO_REVEAL_MS = 750;

/**
 * Owns the pack-opening state machine. Pure orchestration: it sequences the
 * scripted transitions (rip -> open -> reveal) on timers and exposes intent
 * methods. The visual components read `state`/`revealedCount` and animate
 * toward the matching pose.
 */
export function usePackOpeningState(): PackOpeningController {
  const [state, setState] = useState<PackOpeningState>('idle');
  const [revealedCount, setRevealedCount] = useState(0);
  const timers = useRef<number[]>([]);

  // Mirror of `state` for synchronous reads inside event handlers (avoids
  // impure nested state updates, which StrictMode would double-invoke).
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const clearTimers = useCallback(() => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  // Advance to "complete" a beat after the final card is revealed.
  useEffect(() => {
    if (revealedCount >= TOTAL_CARDS && state === 'revealingCards') {
      const id = window.setTimeout(() => setState('complete'), 120);
      return () => window.clearTimeout(id);
    }
  }, [revealedCount, state]);

  const after = useCallback((ms: number, fn: () => void) => {
    const id = window.setTimeout(fn, ms);
    timers.current.push(id);
  }, []);

  const beginRipDrag = useCallback(() => {
    setState((s) => (s === 'idle' ? 'draggingRip' : s));
  }, []);

  const cancelRip = useCallback(() => {
    setState((s) => (s === 'draggingRip' ? 'idle' : s));
  }, []);

  const completeRip = useCallback(() => {
    setState((s) => (s === 'idle' || s === 'draggingRip' ? 'ripped' : s));
    playSfx('pack_rip_complete');
    after(RIP_TO_OPEN_MS, () => {
      setState((s) => (s === 'ripped' ? 'opening' : s));
      playSfx('pack_open');
    });
    after(OPEN_TO_REVEAL_MS, () => {
      setState((s) => (s === 'opening' ? 'revealingCards' : s));
    });
  }, [after]);

  const revealNext = useCallback(() => {
    if (stateRef.current !== 'revealingCards') return;
    setRevealedCount((c) => Math.min(c + 1, TOTAL_CARDS));
  }, []);

  const reset = useCallback(() => {
    clearTimers();
    setState('idle');
    setRevealedCount(0);
  }, [clearTimers]);

  const autoOpen = useCallback(() => {
    clearTimers();
    setRevealedCount(0);
    setState('opening');
    playSfx('pack_open');
    after(AUTO_OPEN_TO_REVEAL_MS, () => setState('revealingCards'));
  }, [clearTimers, after]);

  const skipToRare = useCallback(() => {
    clearTimers();
    setState('revealingCards');
    setRevealedCount(TOTAL_CARDS - 1);
  }, [clearTimers]);

  return {
    state,
    revealedCount,
    totalCards: TOTAL_CARDS,
    beginRipDrag,
    cancelRip,
    completeRip,
    revealNext,
    reset,
    autoOpen,
    skipToRare,
  };
}
