import { COMMON_CARD, ULTRARARE_CARD, type CardAssets } from './cardAssets';

export type PresetId = 'normal' | 'holo' | 'maskedHolo' | 'ultimate';

export type PresetUniforms = {
  /** Shader branch: 0=Normal, 1=Holo Foil (full), 2=Masked Holo, 3=Ultimate. */
  mode: number;
  /** Overall foil intensity (0..~1.4). */
  holoStrength: number;
  /** How fast the rainbow shimmer moves over time. */
  shimmerSpeed: number;
  /** How tightly hue varies with view angle (higher = denser rainbow). */
  rainbowScale: number;
  /** Strength of the moving glint highlight band. */
  glintStrength: number;
};

export type Preset = {
  id: PresetId;
  label: string;
  short: string;
  card: CardAssets;
  uniforms: PresetUniforms;
  /** When true, render drei <Sparkles> in front of the card. */
  sparkles: boolean;
};

export const PRESETS: Record<PresetId, Preset> = {
  normal: {
    id: 'normal',
    label: 'Normal',
    short: 'Clean print, subtle gloss.',
    card: COMMON_CARD,
    uniforms: {
      mode: 0,
      holoStrength: 0,
      shimmerSpeed: 0,
      rainbowScale: 0,
      glintStrength: 0,
    },
    sparkles: false,
  },
  holo: {
    id: 'holo',
    label: 'Holo Foil',
    short: 'Full-card rainbow shimmer.',
    card: COMMON_CARD,
    uniforms: {
      mode: 1,
      holoStrength: 0.55,
      shimmerSpeed: 0.32,
      rainbowScale: 4.5,
      glintStrength: 0.55,
    },
    sparkles: false,
  },
  maskedHolo: {
    id: 'maskedHolo',
    label: 'Masked Holo',
    short: 'Foil only inside the mask.',
    card: COMMON_CARD,
    uniforms: {
      mode: 2,
      holoStrength: 0.95,
      shimmerSpeed: 0.42,
      rainbowScale: 5.5,
      glintStrength: 0.85,
    },
    sparkles: false,
  },
  ultimate: {
    id: 'ultimate',
    label: 'Ultimate',
    short: 'Premium tier: foil + parallax + sparkles.',
    card: ULTRARARE_CARD,
    uniforms: {
      mode: 3,
      holoStrength: 1.05,
      shimmerSpeed: 0.5,
      rainbowScale: 6.5,
      glintStrength: 1.1,
    },
    sparkles: true,
  },
};

export const PRESET_ORDER: PresetId[] = [
  'normal',
  'holo',
  'maskedHolo',
  'ultimate',
];
