import { asset } from './cardAssets';

export type PackAssets = {
  /** Front texture for the booster pack. */
  front: string;
  /** Back texture. For now we reuse the front sprite (the pack does not flip). */
  back: string;
};

export const packAssets: PackAssets = {
  front: asset('packs/T_BoosterPack.png'),
  back: asset('packs/T_BoosterPack.png'),
};

/** Textures the pack scene loads up-front. */
export const PACK_TEXTURE_PATHS = [packAssets.front] as const;
