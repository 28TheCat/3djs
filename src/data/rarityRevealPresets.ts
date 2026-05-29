import type { PresetId } from './cardPresets';

export type Rarity = 'common' | 'rare' | 'epic' | 'legendary' | 'ultimate';

export type ParticleBurst = 'none' | 'small' | 'medium' | 'large' | 'huge';

export type RarityRevealPreset = {
  /** Seconds the card's entrance animation takes. */
  revealDuration: number;
  /** Seconds of "anticipation" hold before the card turns face-up. */
  anticipation: number;
  /** 0..~1.6 strength of the glow halo behind the card. */
  glowIntensity: number;
  /** Hex colour of the rarity glow / accent. */
  glowColor: string;
  /** Particle burst size keyword (mapped to a count in the scene). */
  particleBurst: ParticleBurst;
  /** 0..~0.5 screen-shake amplitude on reveal. */
  screenShake: number;
  /** 0..1 how much the rest of the scene dims to focus the card. */
  screenDim: number;
  /** Which card visual preset to render this rarity with. */
  cardPreset: PresetId;
  /** Sfx hook name fired when this rarity is revealed. */
  sfx:
    | 'card_reveal_common'
    | 'card_reveal_rare'
    | 'card_reveal_epic'
    | 'card_reveal_legendary'
    | 'card_reveal_ultimate';
};

/**
 * Data-driven reveal treatment per rarity. Only `common` and `rare` are
 * exercised today, but the higher tiers are defined so adding richer packs
 * later is purely a content change -- no new reveal code required.
 */
export const rarityRevealPresets: Record<Rarity, RarityRevealPreset> = {
  common: {
    revealDuration: 0.45,
    anticipation: 0.0,
    glowIntensity: 0.2,
    glowColor: '#9fb6ff',
    particleBurst: 'small',
    screenShake: 0,
    screenDim: 0,
    cardPreset: 'normal',
    sfx: 'card_reveal_common',
  },
  rare: {
    revealDuration: 0.85,
    anticipation: 0.35,
    glowIntensity: 0.75,
    glowColor: '#ffd76a',
    particleBurst: 'medium',
    screenShake: 0.16,
    screenDim: 0.4,
    cardPreset: 'ultimate',
    sfx: 'card_reveal_rare',
  },
  epic: {
    revealDuration: 1.0,
    anticipation: 0.5,
    glowIntensity: 0.95,
    glowColor: '#c08bff',
    particleBurst: 'large',
    screenShake: 0.25,
    screenDim: 0.5,
    cardPreset: 'maskedHolo',
    sfx: 'card_reveal_epic',
  },
  legendary: {
    revealDuration: 1.25,
    anticipation: 0.65,
    glowIntensity: 1.2,
    glowColor: '#ff9d52',
    particleBurst: 'large',
    screenShake: 0.35,
    screenDim: 0.6,
    cardPreset: 'ultimate',
    sfx: 'card_reveal_legendary',
  },
  ultimate: {
    revealDuration: 1.5,
    anticipation: 0.8,
    glowIntensity: 1.6,
    glowColor: '#7effff',
    particleBurst: 'huge',
    screenShake: 0.45,
    screenDim: 0.7,
    cardPreset: 'ultimate',
    sfx: 'card_reveal_ultimate',
  },
};
