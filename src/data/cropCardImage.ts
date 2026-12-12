export type CropSettings = {
  aspect: number;
  zoom: number;
  x: number;
  y: number;
};

export async function drawCrop(
  image: HTMLImageElement,
  settings: CropSettings,
  canvas: HTMLCanvasElement,
) {
  const aspect = settings.aspect || image.naturalWidth / image.naturalHeight;
  const width = Math.min(1200, Math.round(1200 * aspect));
  const height = Math.min(1200, Math.round(1200 / aspect));
  canvas.width = Math.max(1, width);
  canvas.height = Math.max(1, height);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('无法创建裁剪画布');

  const cropWidth = Math.min(image.naturalWidth, image.naturalHeight * aspect) / settings.zoom;
  const cropHeight = cropWidth / aspect;
  const left = (image.naturalWidth - cropWidth) * settings.x / 100;
  const top = (image.naturalHeight - cropHeight) * settings.y / 100;
  context.drawImage(image, left, top, cropWidth, cropHeight, 0, 0, canvas.width, canvas.height);
}
