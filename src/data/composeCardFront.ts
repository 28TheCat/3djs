import {
  CARD_LAYERS, DEFAULT_LAYER, DEFAULT_PLACEMENT,
  type CardLayer, type LayerPlacement, type TemplateSettings,
} from './cardTemplate';

async function loadImage(url: string) {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

async function loadLayer(layer: CardLayer, defaultUrl?: string) {
  if (layer.hidden) return undefined;
  if (layer.source === 'default') return defaultUrl ? { ...layer, image: await loadImage(defaultUrl) } : undefined;
  const url = URL.createObjectURL(layer.source);
  try {
    return { ...layer, image: await loadImage(url) };
  } finally {
    URL.revokeObjectURL(url);
  }
}

function drawLayer(
  context: CanvasRenderingContext2D,
  layer: LayerPlacement & { image: HTMLImageElement },
) {
  const { width, height } = context.canvas;
  const { image, x, y, scale } = layer;
  const fit = Math.min(width / image.naturalWidth, height / image.naturalHeight) * scale / 100;
  const layerWidth = image.naturalWidth * fit;
  const layerHeight = image.naturalHeight * fit;
  context.drawImage(image, (width - layerWidth) / 2 + width * x / 100,
    (height - layerHeight) / 2 + height * y / 100, layerWidth, layerHeight);
}

export async function composeCardFront(artUrl: string, settings: TemplateSettings) {
  const { card_name, energy_cost, card_type, description, frame, layered, layers } = settings;
  const [art, loadedLayers] = await Promise.all([
    loadImage(artUrl),
    layered
      ? Promise.all(CARD_LAYERS.map(({ id, source }) => loadLayer(layers[id] ?? DEFAULT_LAYER, source)))
      : Promise.all(CARD_LAYERS.map(({ id }) => id === 'frame' && frame
        ? loadLayer({ ...DEFAULT_PLACEMENT, source: frame }) : undefined)),
  ]);
  const layerById = Object.fromEntries(CARD_LAYERS.map(({ id }, index) => [id, loadedLayers[index]]));
  const background = layerById.background;
  const border = layerById.frame;
  const portrait = layerById.portrait;
  const portraitFrame = layerById.portrait_frame;
  const titleBanner = layerById.title_banner;
  const typeBanner = layerById.type_banner;
  const orb = layerById.energy_orb;
  const canvas = document.createElement('canvas');
  const base = background ?? border;
  const aspect = base ? base.image.naturalWidth / base.image.naturalHeight : 2 / 3;
  const width = canvas.width = Math.max(1, Math.round(1080 * Math.min(1, aspect)));
  const height = canvas.height = Math.max(1, Math.round(1080 * Math.min(1, 1 / aspect)));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas unavailable');

  const unit = Math.min(width, height);
  const radius = unit * 0.045;
  context.beginPath();
  context.roundRect(0, 0, width, height, radius);
  context.clip();
  context.fillStyle = '#101a2d';
  context.fillRect(0, 0, width, height);
  if (background) drawLayer(context, background);

  const x = width * 0.065;
  const y = height * 0.055;
  const artWidth = width - 2 * x;
  const artHeight = height * 0.67;
  context.save();
  context.beginPath();
  context.roundRect(x, y, artWidth, artHeight, radius * 0.7);
  context.clip();
  const portraitImage = portrait?.image ?? art;
  const portraitScale = Math.max(artWidth / portraitImage.naturalWidth, artHeight / portraitImage.naturalHeight);
  const portraitCropWidth = artWidth / portraitScale;
  const portraitCropHeight = artHeight / portraitScale;
  context.drawImage(portraitImage, (portraitImage.naturalWidth - portraitCropWidth) / 2,
    (portraitImage.naturalHeight - portraitCropHeight) / 2, portraitCropWidth, portraitCropHeight,
    x, y, artWidth, artHeight);
  context.restore();

  if (border) {
    if (layered) drawLayer(context, border);
    else context.drawImage(border.image, 0, 0, width, height);
  } else if (!layered) {
    const inset = unit * 0.022;
    context.strokeStyle = '#c4a96f';
    context.lineWidth = unit * 0.008;
    context.beginPath();
    context.roundRect(inset, inset, width - 2 * inset, height - 2 * inset, radius * 0.8);
    context.stroke();
    context.strokeStyle = '#77623d';
    context.strokeRect(x, y + artHeight + height * 0.033, artWidth, unit * 0.002);
  }
  if (portraitFrame) drawLayer(context, portraitFrame);
  if (titleBanner) drawLayer(context, titleBanner);
  if (typeBanner) drawLayer(context, typeBanner);
  if (orb) drawLayer(context, orb);

  context.fillStyle = '#f8efd8';
  context.font = `700 ${Math.min(unit * 0.076, height * 0.09)}px "Microsoft YaHei", sans-serif`;
  if (energy_cost.trim()) {
    context.textAlign = 'center';
    context.fillText(energy_cost.trim(), width * 0.105, height * 0.105, unit * 0.13);
    context.textAlign = 'left';
  }
  if (card_type.trim()) {
    context.textAlign = 'center';
    context.font = `700 ${Math.min(unit * 0.05, height * 0.06)}px "Microsoft YaHei", sans-serif`;
    context.fillText(card_type.trim(), width / 2, height * 0.82, artWidth);
    context.textAlign = 'left';
  }
  context.font = `700 ${Math.min(unit * 0.076, height * 0.09)}px "Microsoft YaHei", sans-serif`;
  if (card_name.trim()) context.fillText(card_name.trim(), x, height * 0.855, artWidth);
  context.fillStyle = '#d2d9ea';
  context.font = `400 ${Math.min(unit * 0.046, height * 0.06)}px "Microsoft YaHei", sans-serif`;
  if (description.trim()) context.fillText(description.trim(), x, height * 0.925, artWidth);
  const backLayer = layerById.card_back;
  let back: string | undefined;
  if (backLayer) {
    const backCanvas = document.createElement('canvas');
    backCanvas.width = width;
    backCanvas.height = height;
    const backContext = backCanvas.getContext('2d');
    if (!backContext) throw new Error('Canvas unavailable');
    drawLayer(backContext, { ...backLayer, x: 0, y: 0, scale: 100 });
    back = backCanvas.toDataURL('image/png');
  }
  return { url: canvas.toDataURL('image/png'), aspect: width / height, back };
}
