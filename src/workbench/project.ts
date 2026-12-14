import type { Coating } from '../shaders/surfaceFinish';
import type { AppMode } from '../components/ModeSwitcher';
import { asset, COMMON_CARD } from '../data/cardAssets';
import { drawLayer, layer, starter, W, H, type Layer } from '../designer/design';

export type Side = 'front' | 'back';
export { finishes } from '../shaders/surfaceFinish';
export type Face = {
  layers: Layer[];
  background: string;
  finish: number;
  strength: number;
  mask?: string;
};
export type Project = Record<Side, Face> & {
  width: number;
  height: number;
  depth: number;
  radius: number;
  edge: string;
  rim: number;
};
const sizes = {
  card: [63, 88, 0.8, 3, '#ebe5dc', 0],
  badge: [58, 58, 4, 29, '#a5a6af', 0.6],
  shikishi: [136, 120, 2, 0, '#d2a85d', 2],
  spire: [63, 88, 0.8, 4, '#a57943', 0],
} as const;
export const products = { card: '卡牌', badge: '吧唧', shikishi: '色纸', spire: '杀戮尖塔' };
export const templates = {
  card: ['隐者', '星夜旅人', '星海幼鲸', '落日守望'],
  badge: ['粉色心动', '深海'],
  shikishi: ['粉色心动', '深海'],
  spire: ['打击', '星夜旅人'],
};
export function artwork(value: string, label: string, h: number) {
  return layer('image', { value, label, w: W, h, y: h / 2 });
}
export function createProject(mode: AppMode, index = 0): Project {
  const [width, height, depth, radius, edge, rim] = sizes[mode];
  const h = (W * height) / width;
  const front: Face = { layers: [], background: '#faf8f4', finish: 1, strength: 1 };
  const back: Face = {
    ...front,
    layers: [],
    background: mode === 'badge' ? '#b7b9be' : '#f6f1e7',
    finish: 0,
  };
  if (index >= 0) {
    if (mode === 'badge' || mode === 'shikishi') {
      front.layers = [
        artwork(
          asset(index ? 'shikishi/deepwater.webp' : 'shikishi/pink-heart.png'),
          templates[mode][index],
          h,
        ),
      ];
    } else {
      if (mode === 'card' && !index) front.layers = [artwork(COMMON_CARD.front, '隐者', h)];
      else {
        const preset = starter(index === 0 ? 2 : index === 1 ? 3 : index - 2);
        front.layers = preset.layers.map((l) => ({ ...l, y: (l.y * h) / H }));
        front.background = preset.background;
      }
      back.layers = [artwork(COMMON_CARD.back, '背面', h)];
    }
  }
  const doc: Project = { front, back, width, height, depth, radius, edge, rim };
  if (mode === 'card' && index === 0) {
    doc.height = Math.round(width / COMMON_CARD.frontAspect);
    for (const l of [...front.layers, ...back.layers]) {
      l.h = (W * doc.height) / width;
      l.y = l.h / 2;
    }
  }
  return doc;
}

// Coordinates use a fixed 750-unit width. Resizing keeps the artwork centred and undistorted.
export function resize(p: Project, width: number, height: number): Project {
  const dy = (W * (height / width - p.height / p.width)) / 2;
  const adjust = (f: Face) => ({ ...f, layers: f.layers.map((l) => ({ ...l, y: l.y + dy })) });
  return {
    ...p,
    width,
    height,
    radius: Math.min(p.radius, width / 2, height / 2),
    front: adjust(p.front),
    back: adjust(p.back),
  };
}

export function paint(
  p: Project,
  face: Face,
  round: boolean,
  images: Map<string, HTMLImageElement>,
  mask = false,
  cut = false,
  coated = false,
) {
  const h = (W * p.height) / p.width;
  const canvas = document.createElement('canvas');
  const scale = 1800 / Math.max(W, h);
  canvas.width = Math.round(W * scale);
  canvas.height = Math.round(h * scale);
  const c = canvas.getContext('2d')!;
  c.scale(canvas.width / W, canvas.height / h);
  const r = round ? W / 2 : (p.radius * W) / p.width;
  c.beginPath();
  c.roundRect(0, 0, W, h, r);
  if (cut) c.clip();
  c.fillStyle = mask ? (face.mask ? 'transparent' : 'white') : face.background;
  c.fillRect(0, 0, W, h);
  for (const l of face.layers) {
    if (!mask) drawLayer(c, l, images);
    else if (l.id === face.mask) {
      c.clearRect(0, 0, W, h);
      drawLayer(c, l, images);
      c.globalCompositeOperation = 'source-in';
      c.fillStyle = 'white';
      c.fillRect(0, 0, W, h);
      c.globalCompositeOperation = 'source-over';
    }
  }
  // A fixed light strip shows the finish without animating the editing canvas.
  if (coated && face.finish && face.strength) {
    const film = face.mask ? paint(p, face, round, images, true) : canvas;
    const ctx = film.getContext('2d')!;
    ctx.save();
    if (face.mask) ctx.globalCompositeOperation = 'source-in';
    const gradient = ctx.createLinearGradient(0, 0, W, h * 0.7);
    const stops =
      face.finish === 3
        ? ['#905316', '#fff2b3', '#cd8526', '#fff6ab']
        : face.finish === 2
          ? ['#a65df8', '#55deff', '#98ffc5', '#fff68e', '#ff73af']
          : ['#ffffff00', '#ffffff00', '#ffffff', '#ffffff00', '#ffffff00'];
    stops.forEach((color, i) => gradient.addColorStop(i / (stops.length - 1), color));
    ctx.fillStyle = gradient;
    ctx.globalAlpha = face.strength * [0, 0.12, 0.33, 0.66][face.finish];
    ctx.fillRect(0, 0, W, h);
    ctx.restore();
    if (face.mask) c.drawImage(film, 0, 0, W, h);
  }
  if (p.rim > 0) {
    c.beginPath();
    c.roundRect(0, 0, W, h, r);
    if (mask) c.globalCompositeOperation = 'destination-out';
    c.strokeStyle = mask ? 'white' : p.edge;
    c.lineWidth = (2 * p.rim * W) / p.width;
    c.stroke();
  }
  return canvas;
}

// Stack the two alpha masks in one texture, so a flip never needs another texture load.
export function makeCoating(p: Project, round: boolean, images: Map<string, HTMLImageElement>): Coating {
  const { front, back } = p;
  const atlas = document.createElement('canvas');
  const sides = [front, back];
  const detailed = p.rim > 0 || sides.some(face => face.mask);
  const width = detailed ? Math.round(1536 * p.width / Math.max(p.width, p.height)) : 1;
  const height = detailed ? Math.round(1536 * p.height / Math.max(p.width, p.height)) : 1;
  atlas.width = width;
  atlas.height = height * 2;
  const ctx = atlas.getContext('2d')!;
  if (detailed) {
    sides.forEach((face, i) => ctx.drawImage(paint(p, face, round, images, true), 0, i * height, width, height));
  } else {
    ctx.fillRect(0, 0, width, height * 2);
  }
  return { mask: atlas.toDataURL(), values: [front.finish, front.strength, back.finish, back.strength] };
}

export async function draft(mode: AppMode, value?: Project) {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const open = indexedDB.open('studio-workbench', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('projects');
    open.onsuccess = () => resolve(open.result);
    open.onerror = () => reject(open.error);
  });
  try {
    return await new Promise<Project | undefined>((resolve, reject) => {
      const tx = db.transaction('projects', value ? 'readwrite' : 'readonly');
      const store = tx.objectStore('projects');
      const read = value ? undefined : store.get(mode);
      if (value) store.put(value, mode);
      tx.oncomplete = () => resolve(read?.result);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}
