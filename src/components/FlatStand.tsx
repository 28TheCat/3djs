import { useEffect, useMemo } from 'react';
import { CanvasTexture, SRGBColorSpace } from 'three';
import type { CardSize } from '../data/cardSize';
import type { StandStyle } from '../data/standStyles';

type FlatStyle = Exclude<StandStyle, 'none' | 'solid'>;

function drawStand(style: FlatStyle, exterior: boolean) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.translate(512, 128);
  const accent = exterior ? '#ffbd66' : '#9580ff';
  const light = exterior ? '#fff2c3' : '#cbdaff';
  const shadow = style === 'shadow';
  ctx.save();
  ctx.scale(1, shadow ? 0.14 : 0.25);
  const fade = ctx.createRadialGradient(0, 0, 0, 0, 0, 500);
  fade.addColorStop(0, shadow ? '#000000bc' : light + 'cd');
  fade.addColorStop(0.38, shadow ? '#00000073' : accent + '65');
  fade.addColorStop(1, shadow ? '#00000000' : accent + '00');
  ctx.fillStyle = fade;
  ctx.fillRect(-500, -500, 1000, 1000);
  ctx.restore();

  ctx.strokeStyle = light;
  ctx.fillStyle = light;
  ctx.shadowColor = accent;
  ctx.shadowBlur = 10;
  ctx.lineWidth = 3;
  function ellipse(x: number, y: number, tilt = 0) {
    ctx.beginPath();
    ctx.ellipse(0, 0, x, y, tilt, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (style === 'rings') {
    ellipse(415, 76);
    ctx.globalAlpha = 0.5;
    ellipse(355, 59);
  } else if (style === 'orbit') {
    ctx.lineWidth = 2;
    for (const tilt of [-0.16, 0.16]) {
      ellipse(416, 58, tilt);
      ctx.beginPath();
      ctx.arc(410, 410 * tilt, 8, 0, 2 * Math.PI);
      ctx.fill();
    }
    for (const [x, y] of [[-315, -82], [-252, 86], [116, -38]]) {
      ctx.beginPath();
      ctx.moveTo(x, y - 19);
      for (const [dx, dy] of [[4,-4],[17,0],[4,4],[0,19],[-4,4],[-17,0],[-4,-4]]) ctx.lineTo(x + dx, y + dy);
      ctx.fill();
    }
  } else if (style === 'crest') {
    ellipse(430, 100);
    ctx.setLineDash([9, 10]);
    ellipse(466, 112);
    ctx.setLineDash([]);
    for (const offset of [0, Math.PI / 4]) {
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = offset + i * Math.PI / 2;
        ctx.lineTo(430 * Math.cos(a), 100 * Math.sin(a));
      }
      ctx.closePath();
      ctx.stroke();
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export default function FlatStand({ style, size, exterior }: {
  style: FlatStyle;
  size: CardSize;
  exterior: boolean;
}) {
  const texture = useMemo(() => drawStand(style, exterior), [style, exterior]);
  useEffect(() => () => texture.dispose(), [texture]);
  const width = size.width * 1.24;
  return (
    <sprite position={[0, -size.height / 2 - 0.1, 0]} scale={[width, Math.min(width * 0.22, 0.23), 1]}>
      <spriteMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
    </sprite>
  );
}
