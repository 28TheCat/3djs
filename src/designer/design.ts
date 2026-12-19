import { asset } from '../data/cardAssets';
import { STRIKE_CARD } from '../data/cards/strike';
import { spireLayouts } from '../data/spireLayout';
import type { Lighting } from '../data/lighting';
import type { PresetId } from '../data/cardPresets';

export const W = 750,
  H = 1050;
export type Layer = {
  id: string;
  label?: string;
  number?: number;
  crop?: [number, number, number, number];
  kind: 'image' | 'text' | 'panel' | 'frame' | 'star';
  value: string;
  x: number;
  y: number;
  w: number;
  h: number;
  angle: number;
  scale: number;
  opacity: number;
  color: string;
  size: number;
  font: string;
  bold: boolean;
  hidden?: boolean;
  locked?: boolean;
};
export type Design = Lighting & { layers: Layer[]; background: string; foil: PresetId; strength: number; back?: string };
export function layer(kind: Layer['kind'], props: Partial<Layer> = {}): Layer {
  return {
    id: crypto.randomUUID?.() ?? Math.random().toString(36).slice(2),
    kind,
    value: '',
    x: W / 2,
    y: H / 2,
    w: 210,
    h: 210,
    angle: 0,
    scale: 1,
    opacity: 1,
    color: '#ffe5ac',
    size: 44,
    font: 'serif',
    bold: false,
    ...props,
  };
}

export const styles = ['宝可梦风格', '游戏王风格', '打击', '全图收藏卡'];
export const scenes = ['星落群山', '暮色之海', '翡翠极光', '紫夜秘境'];
export function starter(i: number): Design {
  const [background, ink, gold] = [
    ['#e4f6f2', '#13364c', '#d59a26'],
    ['#b47343', '#271c18', '#ffdb90'],
    ['#104744', '#fff5cf', '#e9c48c'],
    ['#16132e', '#ffffff', '#ffdc9e'],
  ][i];
  const text = (value: string, y: number, size: number, color = ink, x = 375, w = 620) =>
    layer('text', { value, y, size, color, x, w, h: size * 1.4, bold: size >= 40 });
  const panel = (y: number, w: number, h: number, color: string, opacity = 1) =>
    layer('panel', { y, w, h, color, opacity });
  const art = (y: number, w: number, h: number) => layer('image', { value: scenes[i], y, w, h });
  const frame = layer('frame', { w: 720, h: 1020, color: gold, locked: true });
  const layouts = [
    [
      panel(363, 660, 466, '#265674'),
      art(363, 644, 450),
      text('星海幼鲸', 82, 48, ink, 210, 320),
      text('HP  120  ◈', 82, 32, ink, 565, 220),
      text('✦    潮汐回响                 60', 696, 37),
      panel(764, 600, 2, ink),
      text('从星海深处唤来潮水，恢复 20 点体力。', 830, 28),
      text('O C E A N    /    001', 950, 21),
      frame,
    ],
    [
      panel(92, 656, 82, '#d59f67'),
      text('落日的守望者', 92, 46),
      text('✦  ✦  ✦  ✦  ✦', 174, 30, gold, 514, 350),
      panel(455, 535, 518, '#39283a'),
      art(455, 515, 498),
      panel(848, 646, 218, '#f6e3bd'),
      text('【 星灵族 · 效果 】', 790, 33),
      text('黄昏降临时，守望者将点亮最后一座灯塔。', 853, 27),
      text('ATK  2100    /    DEF  1600', 920, 26),
      frame,
    ],
    [],
    [
      art(525, W, H),
      panel(877, 682, 240, '#0c1027', 0.64),
      text('A S T R A L    •    S E R I E S', 85, 22, gold),
      layer('star', { y: 760, w: 67, h: 67, color: gold }),
      text('星  夜  旅  人', 856, 65, gold),
      text('N I G H T F A L L     /     0 0 1', 940, 22),
      frame,
    ],
  ];
  if (i === 2) return strikeDesign();
  return { background, layers: layouts[i], foil: 'holo', strength: 1 };
}



function strikeDesign(): Design {
  const { art, title, type, cost, body } = spireLayouts['1'];
  // Align the visible bounds of the 512px source layers to the portrait canvas.
  const scale = W / 342;
  const x = (v: number) => W / 2 + (v - 256) * scale;
  const y = (v: number) => H / 2 + (v - 248) * scale;
  function part(label: string, path: string, crop: Layer['crop'], locked = true) {
    const [left, top, width, height] = crop ?? [art.x, art.y, art.width, art.height];
    return layer('image', { label, value: asset('cards/front/sts1/' + path), crop, locked,
      x: x(left + width / 2), y: y(top + height / 2), w: width * scale, h: height * scale });
  }
  function field(label: string, value: string, box: typeof title, color = '#fff4dd', size = box.size) {
    return layer('text', { label, value, color, x: x(box.x), y: y(box.y), w: box.width * scale,
      h: size * scale * 1.4, size: Math.round(size * scale), bold: true, font: 'sans-serif' });
  }
  return { background: 'transparent', foil: 'normal', strength: 1, layers: [
    part('底图', 'backgrounds/attack/ironclad/BgAttackRed.png', [106,47,299,419]),
    part('插画', 'artworks/normal/ironclad/Attack/Red-Strike-Art.png', undefined, false),
    part('外框', 'frames/attack/FrameAttackCommon.png', [125,108,262,185]),
    part('标题条', 'banners/BannerCommon.png', [94,58,324,76]),
    part('费用球', 'orbs/CardRedOrb.png', [87,29,71,71]),
    field('卡名', STRIKE_CARD.card_name, title),
    field('能量费用', STRIKE_CARD.energy_cost, cost),
    field('类型', STRIKE_CARD.card_type, type, type.color),
    field('效果描述', STRIKE_CARD.description, body, '#fff4dd', body.size * body.scale),
  ] };
}

type Context = CanvasRenderingContext2D;
function star(c: Context, x: number, y: number, r: number) {
  c.beginPath();
  for (let n = 0; n < 8; n++) {
    const a = (n * Math.PI) / 4,
      d = n % 2 ? r * 0.28 : r;
    c.lineTo(x + d * Math.cos(a), y + d * Math.sin(a));
  }
  c.closePath();
  c.fill();
}

// Render each deterministic landscape once, including the fine paper grain.
function landscape(index: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 1000;
  canvas.height = 1400;
  const c = canvas.getContext('2d')!;
  let seed = 312 + index;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const [sky, mid, glow, rock] = [
    ['#102349', '#3985b4', '#fff1c0', '#0b2344'],
    ['#44244c', '#cf5362', '#ffd489', '#381c40'],
    ['#061e39', '#159a96', '#c7ffce', '#05243a'],
    ['#131032', '#6143a1', '#ffac95', '#161233'],
  ][index];
  const gradient = c.createLinearGradient(0, 0, 0, 930);
  gradient.addColorStop(0, sky);
  gradient.addColorStop(0.54, mid);
  gradient.addColorStop(0.87, glow);
  c.fillStyle = gradient;
  c.fillRect(0, 0, 1000, 1400);
  c.fillStyle = '#fff5d4';
  for (let i = 0; i < 620; i++)
    star(c, random() * 1000, random() * 740, i % 27 ? random() * 2 : random() * 9 + 3);
  c.strokeStyle = glow;
  c.lineWidth = 2;
  for (const r of [166, 187, 310]) {
    c.beginPath();
    c.arc(500, 602, r, 0, Math.PI * 2);
    c.stroke();
  }
  c.shadowColor = glow;
  c.shadowBlur = 60;
  c.fillStyle = '#fff0c7';
  c.beginPath();
  c.arc(500, 602, 144, 0, Math.PI * 2);
  c.fill();
  c.shadowBlur = 0;
  for (let i = 0; i < 9; i++) {
    const x = random() * 1050,
      y = random() * 520;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x - 146, y + 119);
    c.stroke();
    star(c, x - 146, y + 119, 6);
  }
  for (let band = 0; band < 7; band++) {
    c.fillStyle = rock;
    c.globalAlpha = 0.27 + band * 0.11;
    c.beginPath();
    c.moveTo(0, 1400);
    let noise = 0;
    for (let x = 0; x <= 1000; x += 2) {
      noise = 0.92 * noise + random() * 12 - 6;
      const y =
        774 +
        band * 76 -
        Math.abs(500 - x) * 0.48 +
        Math.sin(x / 93 + band * 5) * 70 +
        Math.sin(x / 24 + band) * 16;
      c.lineTo(x, y + noise);
    }
    c.lineTo(1000, 1400);
    c.fill();
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 500; i++) {
    c.fillStyle = random() > 0.5 ? glow : mid;
    star(c, random() * 1000, 800 + random() * 480, random() * 3);
  }
  for (let i = 0; i < 85000; i++) {
    c.fillStyle = random() > 0.5 ? '#ffffff17' : '#00000015';
    c.fillRect(random() * 1000, random() * 1400, 2, 2);
  }
  return canvas;
}
// Framed templates have a printed paper size. Image compositions use the
// largest visible image, allowing locked trim to overhang the base.
export function designBounds({ layers }: Design) {
  const paper = { x: 0, y: 0, w: W, h: H, fixed: true };
  if (layers.some(l => l.kind === 'frame')) return paper;
  const pictures = layers.filter(l => l.kind === 'image' && !l.hidden && l.opacity > 0);
  const area = (l: Layer) => l.w * l.h * l.scale ** 2;
  if (!pictures.length) return { ...paper, fixed: false };
  const base = pictures.reduce((a, b) => area(a) >= area(b) ? a : b);
  let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
  for (const l of pictures) {
    if (l !== base && !l.locked) continue;
    const angle = l.angle * Math.PI / 180;
    const cos = Math.abs(Math.cos(angle)), sin = Math.abs(Math.sin(angle));
    const dx = (l.w * cos + l.h * sin) * l.scale / 2;
    const dy = (l.h * cos + l.w * sin) * l.scale / 2;
    left = Math.min(left, l.x - dx);
    top = Math.min(top, l.y - dy);
    right = Math.max(right, l.x + dx);
    bottom = Math.max(bottom, l.y + dy);
  }
  return { x: left, y: top, w: Math.ceil(right - left), h: Math.ceil(bottom - top), fixed: false };
}

const art = new Map<string, HTMLCanvasElement>();
export function draw(canvas: HTMLCanvasElement, design: Design, images: Map<string, HTMLImageElement>) {
  const c = canvas.getContext('2d')!;
  const { x, y, w, h, fixed } = designBounds(design);
  c.resetTransform();
  c.clearRect(0, 0, canvas.width, canvas.height);
  c.scale(canvas.width / w, canvas.height / h);
  c.translate(-x, -y);
  if (fixed) {
    c.fillStyle = design.background;
    c.fillRect(x, y, w, h);
  }
  for (const l of design.layers) drawLayer(c, l, images);
}

// The layer list shows the last painted layer first. Sample only on pointer down.
export function pickLayer(design: Design, images: Map<string, HTMLImageElement>, x: number, y: number) {
  const bounds = designBounds(design);
  if (x < bounds.x || y < bounds.y || x >= bounds.x + bounds.w || y >= bounds.y + bounds.h) return;
  const pixel = document.createElement('canvas');
  pixel.width = pixel.height = 1;
  const c = pixel.getContext('2d', { willReadFrequently: true })!;
  c.translate(-Math.floor(x), -Math.floor(y));
  for (let i = design.layers.length - 1; i >= 0; i--) {
    const l = design.layers[i];
    drawLayer(c, l, images);
    if (c.getImageData(0, 0, 1, 1).data[3]) return l;
  }
}

export function drawLayer(c: Context, l: Layer, images: Map<string, HTMLImageElement>) {
  if (l.hidden || l.opacity <= 0) return;
  const { w, h, color, value } = l;
  c.save();
  c.translate(l.x, l.y);
  c.rotate((l.angle * Math.PI) / 180);
  c.scale(l.scale, l.scale);
  c.globalAlpha = l.opacity;
  c.fillStyle = c.strokeStyle = color;
  if (l.kind === 'image') {
    if (scenes.includes(value) && !art.has(value)) art.set(value, landscape(scenes.indexOf(value)));
    const img = art.get(value) ?? images.get(value);
    if (img && l.crop) {
      c.drawImage(img, ...l.crop, -w / 2, -h / 2, w, h);
    } else if (img) {
      const s = Math.max(w / img.width, h / img.height);
      c.beginPath();
      c.rect(-w / 2, -h / 2, w, h);
      c.clip();
      c.drawImage(img, (-s * img.width) / 2, (-s * img.height) / 2, s * img.width, s * img.height);
    }
  } else if (l.kind === 'text') {
    c.font = (l.bold ? 'bold ' : '') + l.size + 'px ' + l.font;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const lines = value.split('\n');
    lines.forEach((line, i) => {
      const y = (i - (lines.length - 1) / 2) * l.size * 1.3;
      if (l.label === '卡名' || l.label === '能量费用') {
        c.strokeStyle = '#38231e';
        c.lineJoin = 'round';
        c.lineWidth = l.size * 0.1;
        c.strokeText(line, 0, y, w);
      }
      c.fillText(line, 0, y, w);
    });
  } else if (l.kind === 'panel') c.fillRect(-w / 2, -h / 2, w, h);
  else if (l.kind === 'star') star(c, 0, 0, w / 2);
  else {
    for (const inset of [0, 14]) {
      c.lineWidth = inset ? 2 : 9;
      c.beginPath();
      c.roundRect(-w / 2 + inset, -h / 2 + inset, w - 2 * inset, h - 2 * inset, 24);
      c.stroke();
    }
    for (const x of [-1, 1]) for (const y of [-1, 1]) star(c, x * (w / 2 - 28), y * (h / 2 - 28), 26);
  }
  c.restore();
}
export function thumbnail(d: Design, images: Map<string, HTMLImageElement>) {
  const canvas = document.createElement('canvas');
  canvas.width = 150;
  const { w, h } = designBounds(d);
  canvas.height = Math.max(1, Math.round(canvas.width * h / w));
  draw(canvas, d, images);
  return canvas.toDataURL();
}


// Keep the selected pixels in place even when the layer is rotated or scaled.
export function cropLayer(l: Layer, image: HTMLImageElement, crop: NonNullable<Layer['crop']>): Partial<Layer> {
  const { naturalWidth: iw, naturalHeight: ih } = image;
  const cover = Math.max(l.w / iw, l.h / ih);
  const [ox, oy, ow, oh] = l.crop ?? [(iw - l.w / cover) / 2, (ih - l.h / cover) / 2, l.w / cover, l.h / cover];
  const [x, y, w, h] = crop;
  const dx = (x - ox + (w - ow) / 2) * l.w / ow * l.scale;
  const dy = (y - oy + (h - oh) / 2) * l.h / oh * l.scale;
  const angle = l.angle * Math.PI / 180;
  return {
    crop, w: w * l.w / ow, h: h * l.h / oh,
    x: l.x + dx * Math.cos(angle) - dy * Math.sin(angle),
    y: l.y + dx * Math.sin(angle) + dy * Math.cos(angle),
  };
}
