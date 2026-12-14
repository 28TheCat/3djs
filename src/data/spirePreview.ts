import { loadImage } from '../utils/imageIO';
import { loadSpireFonts, partNames, wikiPartUrl, type SpireCard } from './spireCards';
import { layerUrls, loadDeck } from './spireLibrary';
import { asset, COMMON_CARD } from './cardAssets';

export const DEFAULT_SPIRE_CARD: SpireCard = {
  title: '打击', description: '造成6点伤害。', cost: '1', type: 'Attack',
  rarity: 'Common', character: 'Ironclad', edition: '1',
};
export const strike = asset('cards/front/sts1/artworks/normal/ironclad/Attack/Red-Strike-Art.png');

// Bound decoded image memory, including when browsing the larger second-edition frames.
const images = new Map<string, Promise<HTMLImageElement>>();
export function previewImage(url: string) {
  let pending = images.get(url);
  if (pending) images.delete(url);
  else {
    pending = loadImage(url, 'no-referrer');
    pending.catch(() => { if (images.get(url) === pending) images.delete(url); });
  }
  images.set(url, pending);
  if (images.size > 12) images.delete(images.keys().next().value!);
  return pending;
}
export function loadPart(name: string) {
  return previewImage(layerUrls.get(name) ?? wikiPartUrl(name));
}

export function warmSpire() {
  void Promise.allSettled([
    previewImage(strike), loadSpireFonts(false, false), loadDeck('1', 'Ironclad'),
    ...partNames(DEFAULT_SPIRE_CARD).map(([, name]) => loadPart(name)),
  ]);
  for (const url of [COMMON_CARD.foilMask, asset('cards/front/sts1/back/default.png')]) {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.src = url;
  }
}
