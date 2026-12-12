export type CropSettings = {
  aspect: number;
  zoom: number;
  x: number;
  y: number;
};

export function cropBounds(image: HTMLImageElement, settings: CropSettings) {
  const aspect = settings.aspect || image.naturalWidth / image.naturalHeight;
  const width = Math.min(image.naturalWidth, image.naturalHeight * aspect) / settings.zoom;
  const height = width / aspect;
  const x = (image.naturalWidth - width) * settings.x / 100;
  const y = (image.naturalHeight - height) * settings.y / 100;
  return { x, y, width, height };
}

export function drawCrop(
  image: HTMLImageElement,
  settings: CropSettings,
  canvas: HTMLCanvasElement,
  longestSide: number | 'native' = 1200,
) {
  const { x, y, width, height } = cropBounds(image, settings);
  const scale = longestSide === 'native' ? 1 : longestSide / Math.max(width, height);
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('无法创建裁剪画布');

  context.drawImage(image, x, y, width, height, 0, 0, canvas.width, canvas.height);
}
