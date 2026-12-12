export type CardAssets = {
  /** Path to the front-face texture. */
  front: string;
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

export const COMMON_CARD: CardAssets = {
  front: asset('cards/front/arts/common-front.png'),
  back: asset('cards/back/default.png'),
  foilMask: asset('cards/effects/overlays/ultrarare-mask.png'),
};

export const ULTRARARE_CARD: CardAssets = {
  front: asset('cards/front/arts/ultrarare-front.png'),
  back: asset('cards/back/default.png'),
  foilMask: asset('cards/effects/overlays/ultrarare-mask.png'),
};

/** All textures the demo loads up-front so preset switching is instant. */
export const ALL_TEXTURE_PATHS = [
  COMMON_CARD.front,
  ULTRARARE_CARD.front,
  COMMON_CARD.back,
  COMMON_CARD.foilMask,
] as const;
