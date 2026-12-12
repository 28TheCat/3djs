import { useLayoutEffect, useRef, useState } from 'react';
import { cropBounds, type CropSettings } from '../data/cropCardImage';
import './crop-guide.css';

export function drawGuide(canvas: HTMLCanvasElement, image: HTMLImageElement, settings: CropSettings, circle = false) {
  const scale = 1800 / Math.max(image.naturalWidth, image.naturalHeight);
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const ctx = canvas.getContext('2d')!;
  const { x, y, width, height } = cropBounds(image, settings);
  ctx.scale(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight);
  ctx.beginPath();
  if (circle) ctx.arc(x + width / 2, y + height / 2, width / 2, 0, Math.PI * 2);
  else ctx.rect(x, y, width, height);
  ctx.globalAlpha = .24;
  ctx.drawImage(image, 0, 0);
  ctx.globalAlpha = 1;
  ctx.save();
  ctx.clip();
  ctx.clearRect(0, 0, image.naturalWidth, image.naturalHeight);
  ctx.drawImage(image, 0, 0);
  ctx.restore();
  ctx.lineWidth = 4 / scale;
  ctx.strokeStyle = '#ffffffdc';
  ctx.stroke();
}

export function useCropGuide() {
  const [hover, setHover] = useState(false);
  const [editing, setEditing] = useState(false);
  return {
    visible: hover || editing,
    dismiss: () => setEditing(false),
    controls: {
      onPointerEnter: (event: React.PointerEvent) => setHover(event.pointerType === 'mouse'),
      onPointerLeave: () => setHover(false),
      onFocus: () => setEditing(true),
      onInput: () => setEditing(true),
      onBlur: () => setEditing(false),
    },
  };
}

export function CropGuide({ image, settings, circle }: {
  image: HTMLImageElement; settings: CropSettings; circle?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    drawGuide(ref.current!, image, settings, circle);
  }, [image, settings, circle]);
  return <canvas ref={ref} className="crop-guide" aria-hidden="true" />;
}
