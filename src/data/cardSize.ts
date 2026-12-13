export const CARD_W = 1;
export const CARD_H = 1.5;
export const CARD_DEPTH = 0.001;
export const CARD_RADIUS = 0.07;

export type CardSize = { width: number; height: number; depth?: number; edge?: string; outline?: import('../utils/cardSilhouette').CardOutline };

export function getCardSize(aspect: number, scale: number): CardSize {
  const height = Math.min(CARD_H, CARD_H / aspect) * scale;
  return { width: height * aspect, height };
}

/** Center crop an image to the card aspect ratio without stretching it. */
export function getCoverUvScale(cardAspect: number, imageAspect: number): [number, number] {
  return [Math.min(1, cardAspect / imageAspect), Math.min(1, imageAspect / cardAspect)];
}
