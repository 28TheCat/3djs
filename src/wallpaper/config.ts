import type { PresetUniforms } from '../data/cardPresets';
import type { CardSize } from '../data/cardSize';

export type WallpaperConfig = {
  front: string;
  back: string;
  mask: string;
  flipped: boolean;
  idleMotion: boolean;
  cardSize: CardSize;
  cornerRadius: number;
  customFront: boolean;
  customBack: boolean;
  uniforms: PresetUniforms;
  foilScale: number;
  speedScale: number;
  sparkles: boolean;
};
