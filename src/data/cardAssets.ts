export type CardAssets = {
  /** Path to the front-face texture. */
  front: string;
  frontAspect: number;
  /** Path to the back-face texture. */
  back: string;
  /** Path to a black/white foil mask. White = foil active, black = no foil. */
  foilMask: string;
};

/**
 * Resolves a public asset path against Vite's configured base URL so textures
 * load correctly whether served from "/" (dev) or "/card-renderer/" (Pages).
 * Exported so the pack-opening data files can resolve their assets the same way.
 */
export const asset = (path: string): string =>
  `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;

export const DEFAULT_CARD_BACK = asset('cards/back/isaac-crown.png');

// All 13 Isaac Steam card PNGs share the same native dimensions.
const ISAAC_ASPECT = 224 / 261;

export const COMMON_CARD: CardAssets = {
  frontAspect: ISAAC_ASPECT,
  front: asset('cards/front/isaac-rebirth-steam-cards/09-IX-the-hermit.png'),
  back: DEFAULT_CARD_BACK,
  foilMask: asset('cards/ultrarare-mask.png'),
};

export const ULTRARARE_CARD: CardAssets = {
  frontAspect: ISAAC_ASPECT,
  front: asset('cards/front/isaac-rebirth-steam-cards/21-XXI-the-world.png'),
  back: DEFAULT_CARD_BACK,
  foilMask: asset('cards/ultrarare-mask.png'),
};

/** All textures the demo loads up-front so preset switching is instant. */
export const ALL_TEXTURE_PATHS = [
  COMMON_CARD.front,
  ULTRARARE_CARD.front,
  COMMON_CARD.back,
  COMMON_CARD.foilMask,
] as const;
