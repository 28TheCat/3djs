import { STRIKE_CARD } from './cards/strike';

const asset = (name: string) => `${import.meta.env.BASE_URL}${name}`;

/** Local, independently replaceable card resources. Portrait art is optional. */
export const CARD_LAYERS = [
  { id: 'background', label: '卡牌背景', required: true, target: 'front', source: asset('cards/front/backgrounds/slate-background.png') },
  { id: 'frame', label: '卡牌边框', required: true, target: 'front', source: asset('cards/front/frames/clean-silver.png') },
  { id: 'portrait', label: '卡牌插画', required: false, target: 'front', source: undefined },
  { id: 'portrait_frame', label: '插画边框', required: true, target: 'front', source: undefined },
  { id: 'title_banner', label: '名称横幅', required: true, target: 'front', source: asset('cards/front/banners/silver-banner.png') },
  { id: 'type_banner', label: '类型横幅', required: true, target: 'front', source: undefined },
  { id: 'energy_orb', label: '能量图标底图', required: true, target: 'front', source: asset('cards/front/energy-orbs/blue-orb.png') },
  { id: 'card_back', label: '卡牌背面', required: true, target: 'back', source: asset('cards/back/default.png') },
] as const;

export type CardLayerId = (typeof CARD_LAYERS)[number]['id'];

export type LayerPlacement = { x: number; y: number; scale: number };
export type CardLayer = LayerPlacement & { source: 'default' | File; hidden?: boolean };

export const DEFAULT_PLACEMENT: LayerPlacement = { x: 0, y: 0, scale: 100 };
export const DEFAULT_LAYER: CardLayer = { ...DEFAULT_PLACEMENT, source: 'default' };

export type TemplateSettings = {
  card_name: string;
  energy_cost: string;
  card_type: string;
  description: string;
  frame?: File;
  layered: boolean;
  layers: Partial<Record<CardLayerId, CardLayer>>;
};

export const DEFAULT_TEMPLATE: TemplateSettings = {
  ...STRIKE_CARD,
  layered: false,
  layers: {},
};
