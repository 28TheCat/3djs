import type { Lighting } from '../data/lighting';
import type { PresetUniforms } from '../data/cardPresets';
import type { CardSize } from '../data/cardSize';

export type WallpaperConfig = Lighting & {
  lighting: { id: number; direction: readonly [number, number, number] };
  front: string;
  back: string;
  mask: string;
  flipped: boolean;
  idleMotion: boolean;
  cardSize: CardSize;
  cornerRadius: number;
  customFront: boolean;
  customBack: boolean;
  stretchBack?: boolean;
  uniforms: PresetUniforms;
  foilScale: number;
  speedScale: number;
  sparkles: boolean;
};
