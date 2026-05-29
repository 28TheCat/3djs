import { COMMON_CARD, ULTRARARE_CARD } from './cardAssets';
import type { Rarity } from './rarityRevealPresets';

export type PackCard = {
  id: string;
  name: string;
  rarity: Rarity;
  front: string;
  back: string;
  foilMask: string;
};

/**
 * The demo pack. We only have one common and one rare art asset right now, so
 * the two commons reuse the same front. The important contract is the reveal
 * order: common -> common -> rare (rare always last).
 */
export const demoPackContents: PackCard[] = [
  {
    id: 'common-001',
    name: 'Blue Brainrot',
    rarity: 'common',
    front: COMMON_CARD.front,
    back: COMMON_CARD.back,
    foilMask: COMMON_CARD.foilMask,
  },
  {
    id: 'common-002',
    name: 'Blue Brainrot Duplicate',
    rarity: 'common',
    front: COMMON_CARD.front,
    back: COMMON_CARD.back,
    foilMask: COMMON_CARD.foilMask,
  },
  {
    id: 'rare-001',
    name: 'Rare Brainrot',
    rarity: 'rare',
    front: ULTRARARE_CARD.front,
    back: ULTRARARE_CARD.back,
    foilMask: ULTRARARE_CARD.foilMask,
  },
];

/** All card textures the pack scene preloads so reveals never hitch. */
export const PACK_CARD_TEXTURE_PATHS = Array.from(
  new Set(
    demoPackContents.flatMap((c) => [c.front, c.back, c.foilMask]),
  ),
);
