import { DEFAULT_SURFACE_FINISH, type SurfaceFinishParameters } from '../shaders/surfaceFinish';
import { COMMON_CARD, ULTRARARE_CARD, type CardAssets } from './cardAssets';

export type PresetId = 'normal' | 'holo' | 'maskedHolo' | 'ultimate' | 'starlight' | 'gilded' | 'tide';

export type PresetUniforms = {
  coating?: import('../shaders/surfaceFinish').Coating;
  /** Shader branch: 0=Normal, 1=Holo Foil (full), 2=Masked Holo, 3=Ultimate, 4–6=procedural finishes. */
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
  finish: SurfaceFinishParameters;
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
    finish: { ...DEFAULT_SURFACE_FINISH, intensity: 0 },
    label: '普通',
    short: '原始卡面，带有柔和光泽。',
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
    finish: { ...DEFAULT_SURFACE_FINISH, intensity: 0.55 },
    label: '全息镭射',
    short: '彩虹流光覆盖整张卡片。',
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
    finish: { ...DEFAULT_SURFACE_FINISH, intensity: 0.95 },
    label: '局部镭射',
    short: '仅在蒙版区域显示镭射效果。',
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
    finish: { ...DEFAULT_SURFACE_FINISH, intensity: 1.05 },
    label: '终极稀有',
    short: '高级效果：镭射、视差和闪光粒子。',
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
  starlight: {
    id: 'starlight',
    finish: { ...DEFAULT_SURFACE_FINISH },
    label: '星河碎闪',
    short: '蓝紫星尘间，四芒星随卡片倾斜依次亮起。',
    card: COMMON_CARD,
    uniforms: { mode: 4, holoStrength: 1, shimmerSpeed: 1, rainbowScale: 0, glintStrength: 0 },
    sparkles: false,
  },
  gilded: {
    id: 'gilded',
    finish: { ...DEFAULT_SURFACE_FINISH },
    label: '流金箔',
    short: '细碎金箔在斜向扫光下逐片闪亮。',
    card: COMMON_CARD,
    uniforms: { mode: 5, holoStrength: 1, shimmerSpeed: 1, rainbowScale: 0, glintStrength: 0 },
    sparkles: false,
  },
  tide: {
    id: 'tide',
    finish: { ...DEFAULT_SURFACE_FINISH },
    label: '碧海波光',
    short: '青蓝水纹缓缓交汇，泛起细亮的波光。',
    card: COMMON_CARD,
    uniforms: { mode: 6, holoStrength: 1, shimmerSpeed: 1, rainbowScale: 0, glintStrength: 0 },
    sparkles: false,
  },
};

export const PRESET_ORDER: PresetId[] = [
  'normal',
  'holo',
  'maskedHolo',
  'ultimate',
  'starlight',
  'gilded',
  'tide',
];

